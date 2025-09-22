import { Link, useNavigate } from "react-router-dom";
import { BankForm } from "../../../components";
import { useApi } from "../../../hooks";
import { showToast } from "../../../services";
//import { BankDetails } from '../../../redux/slices';
import { useDispatch } from "react-redux";

export default function AddBank() {

  const api = useApi();
  const navigate = useNavigate();
  const dispatch=useDispatch();

  const handleSubmit = async (data) => {
    try {
      let { message } = await api.createBank(data);
      //dispatch(BankDetails.actions)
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
          <h1 className="page-title">Add Bank</h1>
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
              <BankForm handleSubmit={handleSubmit} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
