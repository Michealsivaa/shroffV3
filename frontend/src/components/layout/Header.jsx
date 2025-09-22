import React from 'react'
import { useNavigate } from 'react-router-dom'
import { UtilsService } from '../../services';
 
export default function Header() {
 
  const navigate = useNavigate();
  const user = UtilsService.getParsedLocalStorage('user');
 
  const handleLogout = () => {
    UtilsService.clearStorage();
    navigate('/');
  }
 
  const handleToggle = () => {
 
    let body = document.body;
    if (body.classList.contains('sidenav-toggled')) {
      body.classList.remove('sidenav-toggled')
    } else {
      body.classList.add('app', 'sidebar-mini', 'switcher-demo', 'sidenav-toggled')
    }
  }
 
  return (
    <>
      <div className="app-header header">
        <div className="container-fluid">
          <div className="d-flex justify-content-between">
            <a aria-label="Hide Sidebar" className="app-sidebar__toggle" data-bs-toggle="sidebar" onClick={handleToggle}></a>
            {/* <a className="header-brand1 d-flex d-md-none">
              <img src="assets/images/brand/logo.png" className="header-brand-img desktop-logo" alt="logo" />
              <img src="assets/images/brand/logo-1.png" className="header-brand-img toggle-logo" alt="logo" />
              <img src="assets/images/brand/logo-2.png" className="header-brand-img light-logo" alt="logo" />
              <img src="assets/images/brand/logo-3.png" className="header-brand-img light-logo1" alt="logo" />
            </a> */}
 
            <div className='d-flex align-items-center'>
              <div>
                <span className='d-flex fw-bold'>
                  <i className="fa fa-cogs " aria-hidden="true"></i>&nbsp; &nbsp;{user?.company_name}
                </span>
              </div>
              <div className='header-pipe-symbol'>|</div>
              <div className="dropdown profile-1">
                <a href="#" data-bs-toggle="dropdown" className="nav-link pe-2 leading-none d-flex">
                  <span className='d-flex fw-bold'>
                    <i className="fa fa-user" aria-hidden="true"></i>&nbsp; &nbsp;{user?.name}
                  </span>&nbsp;&nbsp;<i className="fa fa-caret-down" aria-hidden="true"></i>
                </a>
               
                <div className="dropdown-menu dropdown-menu-end dropdown-menu-arrow">
                  <div className="dropdown-divider m-0"></div>
                  <a className="dropdown-item" onClick={handleLogout}>
                    <i className="dropdown-icon fa fa-sign-out"></i> Sign out
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
 