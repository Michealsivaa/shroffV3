import { Link, useNavigate, useParams } from "react-router-dom";
import { BankForm } from "../../../components";
import { useApi } from "../../../hooks";
import { showToast } from "../../../services";
import { useEffect, useState } from "react";

export default function EditBank() {

  const api = useApi();
  const navigate = useNavigate();
  const {id}=useParams();
  const [data,setData]=useState({});

  useEffect(() => {
    const fetchBankData = async () => {
      try {
        const response = await api.viewBankById(id);
        setData(response?.Results || {});
      } catch (error) {
        console.error("Error fetching bank data:", error);
        setData({});
      }
    };
  
    fetchBankData();
  }, [id]);
  
  const handleSubmit = async (formdata) => {
    try {
      let { message } = await api.updateBank(formdata,id);
      showToast(message, 'success');
      navigate('/shroff-bank');
    } catch (error) {
      showToast(error.message, 'error');
    }
  }

  return (
    <div className="side-app">
      <div className="page-header">
        <div>
          <h1 className="page-title">Edit Bank</h1>
        </div>
        <div className="ms-auto pageheader-btn">
          <Link to='/shroff-bank' className="back-btn">
            <i className="fa fa-reply" aria-hidden="true"></i> Back
          </Link>
        </div>
      </div>
      <div className="row row-sm">
        <div className="col-lg-12">
          <div className="card custom-card">
            <div className="card-body">
              <BankForm handleSubmit={handleSubmit} initialValue={data}/>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
