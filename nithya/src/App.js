import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import LoginPage from './LoginPage';
import Courses from './Courses/Courses';
import './App.css';
import Login from './User/Login';
import Register from './User/Register';
import View from './ViewApplication/View';
import UserCourseList from './UserCourseList';
import CourseList from './Courses/CourseList';
import LandingPage from './LandPage';
import Logout from './User/Logout';
import DemoPayment from './DemoPayment';
import Scanner from './Scanner';
import AdminCoursesView from './AdminCoursesView';
import AdminDashboard from './AdminDashboard';
import AdminPurchases from './AdminPurchases';
import FeedbackForm from './FeedbackForm';
import AdminComment from './AdminComment';

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/adminlogin" element={<LoginPage />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/login" element={<Login />} />
            <Route path="/view" element={<View />} />
            <Route path="/register" element={<Register />} />
            <Route path="/usercourselist" element={<UserCourseList />} />
            <Route path="/courselist" element={<CourseList />} />
            <Route path="/logout" element={<Logout />} />
            <Route path="/scanner" element={<Scanner />} />
            <Route path="/payment/:courseId" element={<DemoPayment />} />
            <Route path="/AdminCoursesView" element={<AdminCoursesView />} />
            <Route path="/AdminDashboard" element={<AdminDashboard />} />
            <Route path="/AdminPurchases" element={<AdminPurchases />} />
            <Route path="/feedback/:courseId" element={<FeedbackForm />} />
            <Route path="/AdminComment" element={<AdminComment />} />
            
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
