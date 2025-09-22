import React from 'react'
import { useApi } from '../../../hooks';
import { Link, useNavigate } from 'react-router-dom';
import { showToast } from '../../../services';
import { MemberForm } from '../../../components';

export default function MemberCreate() {
  const api = useApi();
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    try {
      let { message } = await api.createMasterMember(data);
      showToast(message, 'success')
      navigate('/companies');
    } catch (error) {
      showToast(error.message, 'error')
    }
  }

  return (
    <>
      <div className="side-app">
        <div className="page-header">
          <div>
            <h1 className="page-title">Member Create</h1>
          </div>
          <div className="ms-auto pageheader-btn">
            <Link to='/members' className="back-btn">
              <i className="fa fa-reply" aria-hidden="true"></i> Back
            </Link>
          </div>
        </div>
        <div className="row row-sm">
          <div className="col-lg-12">
            <div className="card custom-card">
              <div className="card-body">
                <MemberForm handleSubmit={handleSubmit} initialValue={{
                  contact_type_supplier: false,
                  contact_type_agent: false,
                  contact_type_buyer: false
                }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>

  )
}
