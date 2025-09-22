import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApi } from "../../../hooks";
import { MemberForm } from "../../../components";

export default function MemberEdit() {

  const { id } = useParams();
  const [data, setData] = useState({});
  const apiService = useApi();

  useEffect(() => {
    (async () => {
      try {
        let { Results = {} } = await apiService.getMemberById(id);
        setData(Results);
      } catch (error) {
        setData({});
      }
    })();
  }, [id]);

  const handleSubmit = async (values) => {
    try {
      let { message } = await apiService.updateMasterMember(values, id);
      showToast(message, 'success')
      navigate('/members');
    } catch (error) {
      showToast(error.message, 'error')
    }
  }


  return (
    <>
      <div className="side-app">
        <div className="page-header">
          <div>
            <h1 className="page-title">Member Edit</h1>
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
                <MemberForm handleSubmit={handleSubmit} initialValue={data} />

              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
