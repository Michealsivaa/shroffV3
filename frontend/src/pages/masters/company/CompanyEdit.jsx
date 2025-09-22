import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useApi } from "../../../hooks";
import { CompanyDetails } from "../../../components";
import { showToast } from "../../../services";

export default function CompanyEdit() {

  const { id } = useParams();
  const [data, setData] = useState({});
  const apiService = useApi();
  const navigate= useNavigate();

  useEffect(() => {
    (async () => {
      try {
        let { data = {} } = await apiService.viewMasterCompanyById(id);
        setData(data);
      } catch (error) {
        setData({});
      }
    })();
  }, [id]);

  const handleSubmit=async(values)=>{
    try {
      let {message} = await apiService.updateCompanyMaster(values,id);
      showToast(message,'success')
      navigate('/companies');
    } catch (error) {
      showToast(error.message,'error')
    }
  }


  return (
    <>
      <div className="side-app">
        <div className="page-header">
          <div>
            <h1 className="page-title">Company Edit</h1>
          </div>
          <div className="ms-auto pageheader-btn">
            <Link to='/companies' className="back-btn">
              <i className="fa fa-reply" aria-hidden="true"></i> Back
            </Link>
          </div>
        </div>
        <div className="row row-sm">
          <div className="col-lg-12">
            <div className="card custom-card">
              <div className="card-body">
                <CompanyDetails handleSubmit={handleSubmit}  initialValue={data}/>

              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
