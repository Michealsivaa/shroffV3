import { Link, useNavigate, useParams } from "react-router-dom";
import { LcReportForm } from "../../components";
import { useApi, useBlockNavigation } from '../../hooks';
import { showToast } from "../../services";
import { useEffect, useState } from "react";

export default function LcReportEdit() {

    const api = useApi();
    const { id } = useParams();
    const [data, setData] = useState({});
    const navigate = useNavigate();
    const [blockNavigation, setBlockNavigation] = useState(true);

    useBlockNavigation(blockNavigation);

    useEffect(() => {
        if (!blockNavigation) {
            navigate('/lc-report');
        }
    }, [blockNavigation, navigate]);


    useEffect(() => {
        if (!id) return;
        (async () => {
            try {
                let { Results = [] } = await api.getLcReportById(id)
                setData(Results[0] || {});
            } catch (error) {
                setData({});
            }
        })();
    }, [id]);

    const handleSubmit = async (formValues) => {
        try {
            let { message } = await api.updateLcReport(formValues, id);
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
                            <LcReportForm handleSubmit={handleSubmit} initialValue={data} isEdit={true} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
