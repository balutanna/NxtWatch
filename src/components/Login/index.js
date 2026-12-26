import {Component} from 'react'
import Cookies from 'js-cookie'
import {Redirect} from 'react-router-dom'

import ThemeAndVideoContext from '../../context/ThemeAndVideoContext'
import {
  AppContainer,
  FormContainer,
  LoginLogo,
  InputContainer,
  LoginButton,
  SubmitError,
  InputLabel,
  UserInput,
  CheckboxContainer,
  Checkbox,
  ShowPassword,
} from './styledComponents'

const API_BASE = ['https://apis.' , 'ccbp.in'].join('')
const IMG_BASE = ['https://assets.', 'ccbp.in/frontend/react-js'].join('')

class Login extends Component {
  state = {
    username: '',
    password: '',
    showPassword: false,
    showSubmitError: false,
    errorMsg: '',
  }

  onChangeHandler = event => {
    this.setState({[event.target.name]: event.target.value})
  }

  onShowPassword = () => {
    this.setState(prevState => ({showPassword: !prevState.showPassword}))
  }

  onSubmitSuccess = jwtToken => {
    const {history} = this.props
    Cookies.set('jwt_token', jwtToken, {
      expires: 30,
    })
    history.replace('/')
  }

  onSubmitFailure = errorMsg => {
    this.setState({showSubmitError: true, errorMsg})
  }

  submitForm = async event => {
    event.preventDefault()
    const {username, password} = this.state
    const userDetails = {username, password}
    const loginUrl = `${API_BASE}/login`
    const options = {
      method: 'POST',
      body: JSON.stringify(userDetails),
    }
    const response = await fetch(loginUrl, options)
    const data = await response.json()
    if (response.ok === true) {
      this.onSubmitSuccess(data.jwt_token)
    } else {
      this.onSubmitFailure(data.error_msg)
    }
  }

  render() {
    const {username, password, showPassword, showSubmitError, errorMsg} =
      this.state
    const jwtToken = Cookies.get('jwt_token')
    if (jwtToken !== undefined) {
      return <Redirect to="/" />
    }

    return (
      <ThemeAndVideoContext.Consumer>
        {value => {
          const {isDarkTheme} = value
          const logoUrl = isDarkTheme
            ? `${IMG_BASE}/nxt-watch-logo-dark-theme-img.png`
            : `${IMG_BASE}/nxt-watch-logo-light-theme-img.png`

          return (
            <AppContainer isDark={isDarkTheme}>
              <FormContainer isDark={isDarkTheme} onSubmit={this.submitForm}>
                <LoginLogo src={logoUrl} alt="website logo" />
                <InputContainer>
                  <InputLabel isDark={isDarkTheme} htmlFor="username">
                    USERNAME
                  </InputLabel>
                  <UserInput
                    isDark={isDarkTheme}
                    type="text"
                    id="username"
                    name="username"
                    value={username}
                    onChange={this.onChangeHandler}
                    placeholder="Username"
                  />
                </InputContainer>
                <InputContainer>
                  <InputLabel isDark={isDarkTheme} htmlFor="password">
                    PASSWORD
                  </InputLabel>
                  <UserInput
                    isDark={isDarkTheme}
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    value={password}
                    onChange={this.onChangeHandler}
                    placeholder="Password"
                  />
                  <CheckboxContainer>
                    <Checkbox
                      type="checkbox"
                      id="checkbox"
                      onChange={this.onShowPassword}
                    />
                    <ShowPassword isDark={isDarkTheme} htmlFor="checkbox">
                      Show Password
                    </ShowPassword>
                  </CheckboxContainer>
                </InputContainer>
                <LoginButton type="submit">Login</LoginButton>
                {showSubmitError && <SubmitError>*{errorMsg}</SubmitError>}
              </FormContainer>
            </AppContainer>
          )
        }}
      </ThemeAndVideoContext.Consumer>
    )
  }
}

export default Login
