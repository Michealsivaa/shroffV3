import { Link, useNavigate } from "react-router-dom";
import { LcReportForm } from "../../components";
import { useApi, useBlockNavigation } from '../../hooks';
import { showToast } from "../../services";
import { useEffect, useState } from "react";

export default function LcReportCreate() {

  const api = useApi();
  const navigate = useNavigate();
  const [blockNavigation, setBlockNavigation] = useState(true);

  useBlockNavigation(blockNavigation);

  useEffect(() => {
    if (!blockNavigation) {
      navigate('/lc-report');
    }
  }, [blockNavigation, navigate]);


  const handleSubmit = async (formValues) => {
    try {

      let { message } = await api.createLcReport(formValues);
      setBlockNavigation(false);
      showToast(message, 'success');
    } catch (error) {
      showToast(error.message, 'error');
    }

  }

  return (
    <div className="side-app">
      <div className="page-header">
        <div>
          <h1 className="page-title">LC Report</h1>
        </div>
        <div className="ms-auto pageheader-btn">
          <Link to='/lc-report' className="back-btn">
            <i className="fa fa-reply" aria-hidden="true"></i> Back
          </Link>
        </div>
      </div>
      <div className="row row-sm">
        <div className="col-lg-12">
          <div className="card custom-card">
            <div className="card-body">
              <LcReportForm handleSubmit={handleSubmit} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
