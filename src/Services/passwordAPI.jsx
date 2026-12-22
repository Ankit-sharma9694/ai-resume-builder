import {setLoading} from '../Slices/loading'
import { apiConnector } from './apiConnector'
import { passwordEndpoints } from './apis'
import {toast} from 'react-hot-toast'
const {RESETPASSWORD_API,PASSWORDTOKEN_API} = passwordEndpoints;

export function tokenPassword(email,setEmailSent) {
    return async (dispatch) => {
       dispatch(setLoading(true))
        try{
          
        const response = await apiConnector("POST", PASSWORDTOKEN_API, {
          email
        })
        if (!response.data.success) {
          throw new Error(response.data.message)
        }
        setEmailSent(true)
        toast.success("Email sent Successfully",{theme: "dark"})
        return true;
      } catch (error) {
        console.error("PASSWORDTOKEN API ERROR:", error)
        toast.error(error.response?.data?.message || error.message || "Error occurred while sending email",{theme: "dark"})
        return false;
      } finally {
        dispatch(setLoading(false))
      }
    }
}
  

export function resetPassword(password,confirmPassword,token,navigate) {
  return async (dispatch) => {
    // const toastId = toast.loading("Loading...")
     dispatch(setLoading(true))
      try{
        
      const response = await apiConnector("POST", RESETPASSWORD_API, {
        password,confirmPassword,token
      })
      if (!response.data.success) {
        throw new Error(response.data.message)
      }
      navigate('/')
      toast.success("Passowrd reset done",{theme: "dark"})
      return true;
    } catch (error) {
      console.error("RESETPASSWORD API ERROR:", error)
      toast.error(error.response?.data?.message || error.message || "Error while resetting password",{theme: "dark"})
      return false;
    } finally {
      dispatch(setLoading(false))
    }
  }
}