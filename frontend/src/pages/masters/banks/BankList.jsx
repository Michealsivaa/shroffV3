import { useEffect, useState } from "react";
import { Table } from "../../../components";
import { useApi } from "../../../hooks";
import { UtilsService } from "../../../services";
import { Link } from "react-router-dom";

export default function BankList() {
    const [data, setData] = useState([]);
    const user = UtilsService.getParsedLocalStorage('user');
    const [params, setParams] = useState({ page: 1, limit: 10, company_id: user.company_id || null });
    // const [totalRecords, setTotalRecords] = useState(0);
    const apiService = useApi();

    const columns = [
        { key: "index", header: "#"},
        { key: "name", header: "Bank Name" },
        { key: "acc_num", header: "Account Number" },
        { key: "ifsc_code", header: "IFSC Code" },
         { key: "action", header: "Action",render:()=><i className="fa fa-pencil text-success" aria-hidden="true"></i>},
    ];

    const fetchData = async (requestParams) => {
        try {
            const response = await apiService.getCompanyBankDetails(requestParams);
            setData(response?.Results || []);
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
                        <h1 className="page-title">Shroff Banks</h1>
                    </div>
                    <div className="ms-auto pageheader-btn">
                        <Link to={'/shroff-bank/create'} className="btn btn-primary btn-icon text-white">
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
                                        totalCount={0}
                                        navigation={'/shroff-bank'}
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
