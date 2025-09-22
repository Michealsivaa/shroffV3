import { useEffect, useState } from "react";
import { Table } from "../../components";
import { useApi } from "../../hooks";
import { UtilsService } from "../../services";
import { Link } from "react-router-dom";

export default function LcReport() {
    const [data, setData] = useState([]);
    const [totalCounts, setTotalCount] = useState(0);
    const user = UtilsService.getParsedLocalStorage('user');
    const [params, setParams] = useState({ page: 1, limit: 10, company_id: user.company_id || null });
    const apiService = useApi();

    const columns = [
        { key: "index", header: "#" },
        { key: "seq_name", header: "Name" },
        { key: "applicant_name", header: "Applicant" },
        { key: "document_credit_number", header: "Document Credit Number" },
      //  { key: "sale_order", header: "Sales Contract" },
        { key: "date_of_issue_date", header: "Date of Issue date" },

    ];


    const fetchData = async (requestParams) => {
        try {
            const { results = [], total_records } = await apiService.getLcReportList(requestParams);
            setData(results);
            setTotalCount(total_records)
        } catch (error) {
            setData([]);
        }
    };

    useEffect(() => {
        fetchData(params);
    }, [params]);

    const handleParamChanges = (updatedParams) => {
        setParams((prevParams) => ({ ...prevParams, ...updatedParams }));
    };

    return (
        <>
            <div className="side-app">

                <div className="page-header">
                    <div>
                        <h1 className="page-title">LC Reports</h1>
                    </div>
                    <div className="ms-auto pageheader-btn">
                        <Link to={'/lc-report/create'} className="btn btn-primary btn-icon text-white">
                            <span>
                                <i className="fa fa-plus"></i>
                            </span> Add
                        </Link>
                    </div>
                </div>
                <div className="row row-sm">
                    <div className="col-lg-12">
                        <div className="card custom-card">
                            <div className="card-body">

                                <div className=" table-responsive">
                                    <Table
                                        columns={columns}
                                        data={data}
                                        params={params}
                                        handleChanges={handleParamChanges}
                                        totalCount={totalCounts}
                                        navigation="/lc-report"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}