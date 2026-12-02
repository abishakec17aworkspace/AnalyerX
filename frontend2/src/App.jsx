import React from 'react'
import { Route, Routes } from 'react-router-dom'
import LandingPage from './Pages/LandingPage'
import ProtecetedRoute from './component/ProtecetedRoute'
// import Dashboard from './Pages/Dashboard'
import LoginPage from './Pages/LoginPage'
// import UploadingPage from './Pages/UploadingPage'
import DashboardLayout from './Layout/DashboardLayout'
import CleaningPage from './Pages/Dashboard/CleaningPage'
import Overview from './Pages/Dashboard/Overview'
import DataPreview from './Pages/Dashboard/DataPreview'
import Upload from './Pages/Dashboard/Upload'
import { DatasetProvider } from './context/DatasetContext'
// import Charts from './Pages/Dashboard/Charts'
import Charts2 from './Pages/Dashboard/Charts2'
import ProcessingPage from "./Pages/Dashboard/ProcessingPage"
import AiInsight from "./component/AiInsight"
import SupabaseTest from './Pages/SupabaseTest'
import LandingPage2 from './Pages/LandingPage2'


const App = () => {
  return (
    <DatasetProvider>
    <Routes>
      <Route path='/2' element={<LandingPage/>}/>
      <Route path='/' element={<LandingPage2/>}/>
      <Route path='/Login' element={<LoginPage/>}/>
      <Route path="/supabase-test" element={<SupabaseTest />} />


     
      <Route element={<ProtecetedRoute />}>

        {/* Dashboard Parent Route */}
        <Route
          path="/dashboard"
          element={<DashboardLayout />}
        >

          {/* Default Dashboard Page */}
          <Route index
            element={<Upload />}
          />


          {/* Nested Dashboard Pages */}
          <Route path="overview" element={<Overview />} />

          <Route
            path="preview"
            element={<DataPreview />}
          />

          <Route
            path="cleaning"
            element={<CleaningPage />}
          />

          <Route
            path="visualizations"
            element={<Charts2 />}
          />

          <Route path="processing" element={<ProcessingPage />} />
          <Route path="Insights" element={<AiInsight/>} />




        </Route>
      </Route>
    </Routes>
    </DatasetProvider>
  )
}

export default App
