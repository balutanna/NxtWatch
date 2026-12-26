import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'
import ReactPlayer from 'react-player'

import {AiOutlineLike, AiOutlineDislike} from 'react-icons/ai'
import {BiListPlus} from 'react-icons/bi'

import Header from '../Header'
import NavigationBar from '../NavigationBar'
import ThemeAndVideoContext from '../../context/ThemeAndVideoContext'
import FailureView from '../FailureView'

import {
  VideoDetailViewContainer,
  LoaderContainer,
  VideoPlayerContainer,
  PlayVideoTitle,
  PlayVideoStatus,
  PlayVideoStatusContainer,
  PlaySocialButtonsContainer,
  SocialButton,
  ButtonText,
  HrLine,
  ChannelImage,
  ChannelContainer,
  ChannelInfo,
  ChannelName,
  ChannelSubscribers,
  ChannelDescription,
  BtnContainer,
} from './styledComponents'

const API_BASE = ['https://apis.', 'ccbp.in'].join('')

const apiStatusConstants = {
  initial: 'INITIAL',
  success: 'SUCCESS',
  failure: 'FAILURE',
  inProgress: 'IN_PROGRESS',
}

class VideoItemDetails extends Component {
  state = {
    apiStatus: apiStatusConstants.initial,
    videoDetails: {},
    isLiked: false,
    isDisLiked: false,
  }

  componentDidMount() {
    this.getVideoDetails()
  }

  formattedData = data => ({
    id: data.video_details.id,
    title: data.video_details.title,
    videoUrl: data.video_details.video_url,
    thumbnailUrl: data.video_details.thumbnail_url,
    viewCount: data.video_details.view_count,
    publishedAt: data.video_details.published_at,
    description: data.video_details.description,
    name: data.video_details.channel.name,
    profileImageUrl: data.video_details.channel.profile_image_url,
    subscriberCount: data.video_details.channel.subscriber_count,
  })

  getVideoDetails = async () => {
    this.setState({apiStatus: apiStatusConstants.inProgress})

    const {match} = this.props
    const {params} = match
    const {id} = params
    const jwtToken = Cookies.get('jwt_token')

    const url = `${API_BASE}/videos/${id}`
    const options = {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
      method: 'GET',
    }
    const response = await fetch(url, options)
    if (response.ok) {
      const data = await response.json()
      const updatedData = this.formattedData(data)
      this.setState({
        videoDetails: updatedData,
        apiStatus: apiStatusConstants.success,
      })
    } else {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  clickLiked = () => {
    this.setState(prevState => ({
      isLiked: !prevState.isLiked,
      isDisLiked: false,
    }))
  }

  clickDisLiked = () => {
    this.setState(prevState => ({
      isDisLiked: !prevState.isDisLiked,
      isLiked: false,
    }))
  }

  renderLoadingView = () => (
    <LoaderContainer data-testid="loader">
      <Loader type="ThreeDots" color="#0b69ff" height="50" width="50" />
    </LoaderContainer>
  )

  renderPlayVideoView = () => {
    const {videoDetails, isLiked, isDisLiked} = this.state

    return (
      <ThemeAndVideoContext.Consumer>
        {value => {
          const {isDarkTheme, addVideo, savedVideos = []} = value
          const textColor = isDarkTheme ? '#64748b' : '#231f20'
          const likeIconColor = isLiked ? '#2563eb' : '#64748b'
          const dislikeIconColor = isDisLiked ? '#2563eb' : '#64748b'

          let isSaved
          const index = savedVideos.findIndex(
            eachVideo => eachVideo.id === videoDetails.id,
          )
          if (index === -1) {
            isSaved = false
          } else {
            isSaved = true
          }

          const saveIconColor = isSaved ? '#2563eb' : '#64748b'

          const onClickSave = () => {
            addVideo(videoDetails)
          }

          return (
            <VideoPlayerContainer>
              <ReactPlayer url={videoDetails.videoUrl} controls width="100%" />
              <PlayVideoTitle color={textColor}>
                {videoDetails.title}
              </PlayVideoTitle>
              <PlayVideoStatusContainer>
                <div>
                  <PlayVideoStatus color={textColor}>
                    {videoDetails.viewCount}
                  </PlayVideoStatus>
                  <PlayVideoStatus color={textColor}>
                    {videoDetails.publishedAt}
                  </PlayVideoStatus>
                </div>
                <PlaySocialButtonsContainer>
                  <BtnContainer>
                    <SocialButton
                      type="button"
                      color={likeIconColor}
                      onClick={this.clickLiked}
                    >
                      <AiOutlineLike size={25} />
                      <ButtonText color={likeIconColor}>Like</ButtonText>
                    </SocialButton>
                  </BtnContainer>
                  <BtnContainer>
                    <SocialButton
                      type="button"
                      color={dislikeIconColor}
                      onClick={this.clickDisLiked}
                    >
                      <AiOutlineDislike size={25} />
                      <ButtonText color={dislikeIconColor}>Dislike</ButtonText>
                    </SocialButton>
                  </BtnContainer>
                  <BtnContainer>
                    <SocialButton
                      type="button"
                      color={saveIconColor}
                      onClick={onClickSave}
                    >
                      <BiListPlus size={25} />
                      <ButtonText color={saveIconColor}>
                        {isSaved ? 'Saved' : 'Save'}
                      </ButtonText>
                    </SocialButton>
                  </BtnContainer>
                </PlaySocialButtonsContainer>
              </PlayVideoStatusContainer>
              <HrLine />
              <ChannelContainer>
                <ChannelImage
                  src={videoDetails.profileImageUrl}
                  alt="channel logo"
                />
                <ChannelInfo>
                  <ChannelName color={textColor}>
                    {videoDetails.name}
                  </ChannelName>
                  <ChannelSubscribers color={textColor}>
                    {videoDetails.subscriberCount}
                  </ChannelSubscribers>
                  <ChannelDescription color={textColor}>
                    {videoDetails.description}
                  </ChannelDescription>
                </ChannelInfo>
              </ChannelContainer>
            </VideoPlayerContainer>
          )
        }}
      </ThemeAndVideoContext.Consumer>
    )
  }

  onRetry = () => {
    this.getVideoDetails()
  }

  renderFailureView = () => <FailureView onRetry={this.onRetry} />

  renderVideoDetailView = () => {
    const {apiStatus} = this.state

    switch (apiStatus) {
      case apiStatusConstants.success:
        return this.renderPlayVideoView()
      case apiStatusConstants.failure:
        return this.renderFailureView()
      case apiStatusConstants.inProgress:
        return this.renderLoadingView()
      default:
        return null
    }
  }

  render() {
    return (
      <ThemeAndVideoContext.Consumer>
        {value => {
          const {isDarkTheme} = value
          const bgColor = isDarkTheme ? '#0f0f0f' : '#f9f9f9'

          return (
            <>
              <Header />
              <NavigationBar />
              <VideoDetailViewContainer
                data-testid="videoItemDetails"
                bgcolor={bgColor}
              >
                {this.renderVideoDetailView()}
              </VideoDetailViewContainer>
            </>
          )
        }}
      </ThemeAndVideoContext.Consumer>
    )
  }
}

export default VideoItemDetails
