// import {toast} from 'react-toastify'
import toast from "react-hot-toast";
import {setLoading} from '../Slices/loading'
import { apiConnector } from "./apiConnector"
import { userEndpoints } from './apis'

const {
  SENDOTP_API,
  SIGNUP_API,
  LOGIN_API
} = userEndpoints

export function sendOtp(email, navigate,signupData){
  return async (dispatch) => {
     dispatch(setLoading(true))
    try {
      const response = await apiConnector("POST", SENDOTP_API, {
        email,
        checkUserPresent: true,
      })
      if (!response.data.success) {
        throw new Error(response.data.message)
      }

      navigate("/otp", { state: { signupData: signupData } });

      toast.success("OTP Sent Successfully")
      return true;
    } catch (error) {
      console.error("SENDOTP API ERROR:", error)
      toast.error(error.response?.data?.message || error.message || "Unable to send OTP")
      return false;
    } finally {
      dispatch(setLoading(false))
    }
  }
}

export function signUp(name,email,password,otp,navigate) {
  return async (dispatch) => {

    dispatch(setLoading(true))
    try {
      const response = await apiConnector("POST", SIGNUP_API, {
        name,
        email,
        password,
        otp,
      })

      if (!response.data.success) {
        throw new Error(response.data.message)
      }
    toast.success("Signup Successful",{theme: "dark"})
      navigate("/login")
      return true;
    } catch (error) {
      console.error("SIGNUP API ERROR:", error)
       toast.error(error.response?.data?.message || error.message || "Unable to sign up",{theme: "dark"})
      navigate("/signup")
      return false;
    } finally {
      dispatch(setLoading(false))
    }
  }
}

export function login(email, password, navigate) {
  return async (dispatch) => {
     dispatch(setLoading(true))
    try {
      const response = await apiConnector("POST", LOGIN_API, {
        email,
        password,
      })

      if (!response.data.success) {
        throw new Error(response.data.message)
      }

       toast.success("Login Successful",{theme: "dark"})
    
      
      localStorage.setItem("token", JSON.stringify(response.data.token))
      localStorage.setItem("user", JSON.stringify(response.data.user))
      navigate("/")

    } catch (error) {
      console.error("LOGIN API ERROR:", error)
       toast.error(error.response?.data?.message || error.message || "Unable to log in",{theme: "dark"})
    } finally {
      dispatch(setLoading(false))
    }
  }
}

export function logout(navigate) {
    return () => {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
      toast.success("Logged Out",{theme: "dark"})
      navigate("/")
    }
}
