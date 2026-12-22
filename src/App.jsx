import './App.css'
import { lazy, Suspense } from "react";
import {Routes,Route} from 'react-router-dom'
import Navbar from './Components/Navbar'
import {Toaster} from 'react-hot-toast'

const Login = lazy(() => import('./Pages/Login'));
const Signup = lazy(() => import('./Pages/SignUp'));
const ForgotPassword = lazy(() => import('./Pages/ForgotPassword'));
const CreateResume = lazy(() => import('./Pages/CreateResume'));
const Home = lazy(() => import('./Pages/Home'));
const About = lazy(() => import('./Pages/About'));
const Tut1 = lazy(() => import('./Pages/Tut1'));
const Tut2 = lazy(() => import('./Pages/Tut2'));
const FAQ = lazy(() => import('./Pages/FAQ'));
const ContactUs = lazy(() => import('./Pages/ContactUs'));
const ResumeExamples = lazy(() => import('./Pages/ResumeExamples'));
const OTP = lazy(() => import('./Pages/OTP'));
const UpdatePassword = lazy(() => import('./Pages/UpdatePassword'));
const Templates = lazy(() => import('./Pages/Templates'));
const Resume = lazy(() => import('./Components/Resume'));
const YourResume = lazy(() => import('./Pages/YourResume'));
const ATS = lazy(() => import('./Pages/ATS'));

function App() {
  return (
    <div>
    <Toaster position="top-center" reverseOrder={false} />
      <Navbar  />
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center" role="status">Loading page...</div>}>
      <Routes>
        <Route path='/login' element={<Login/>}/>
        <Route path='/signup' element={<Signup/>}/>
        <Route path='/otp' element={<OTP/>}/>
        <Route path='/forgot-password' element={<ForgotPassword/>}/>
        <Route path='/update-password/:id' element={<UpdatePassword/>}/>
        
        <Route path='/' element={<Home/>}/>

        <Route path='/about' element={<About/>}/>
        <Route path='/faq' element={<FAQ/>}/>
        <Route path='/contact-us' element={<ContactUs/>}/>

        <Route path='/tut1' element={<Tut1/>}/>
        <Route path='/tut2' element={<Tut2/>}/>
        
        <Route path='/create-resume' element={<CreateResume/>}/>
        <Route path='/templates' element={<Templates/>}/>
        <Route path='/example-resume' element={<ResumeExamples/>}/>
        <Route path='/resume' element={<Resume/>}/>
        <Route path='/your-resume' element={<YourResume/>}/>
        <Route path='/ATS' element={<ATS/>}/>
      </Routes>
      </Suspense>
    </div>
  )
}


export default App