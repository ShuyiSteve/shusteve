import '@fontsource-variable/cabin/wght.css'
import '@fontsource-variable/cabin/wght-italic.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminLayout from './admin/AdminLayout'
import Images from './admin/Images'
import AdminPhotos from './admin/Photos'
import PostEditor from './admin/PostEditor'
import AdminPosts from './admin/Posts'
import { Layout } from './components'
import './index.css'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Photos from './pages/Photos'
import Resume from './pages/Resume'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/photos" element={<Photos />} />
          {/* Retired pages: send old links home. */}
          <Route path="/about" element={<Navigate to="/" replace />} />
          <Route path="/vlog/*" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/posts" replace />} />
          <Route path="login" element={<Navigate to="/admin/posts" replace />} />
          <Route path="posts" element={<AdminPosts />} />
          <Route path="posts/new" element={<PostEditor />} />
          <Route path="posts/:id/edit" element={<PostEditor />} />
          <Route path="photos" element={<AdminPhotos />} />
          <Route path="images" element={<Images />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
