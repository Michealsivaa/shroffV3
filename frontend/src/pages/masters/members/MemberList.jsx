import { useEffect, useState } from "react";
import { Table } from "../../../components";
import { useApi } from "../../../hooks";
import { Link } from "react-router-dom";

export default function MemberList() {
    const [data, setData] = useState([]);
    const [params, setParams] = useState({ page: 1, limit: 10, type: 'buyers' });
    const [totalRecords, setTotalRecords] = useState(0);
    const apiService = useApi();

    const columns = [
        { key: "index", header: "#" },
        { key: "name", header: "Member Name" },
         { key: "action", header: "Action",render: (row) => <Link to={`/members/${row.id}`}><i className="fa fa-pencil text-success" aria-hidden="true"></i></Link>},

    ];

    const fetchData = async (requestParams) => {
        try {
            let { type, ...remainingParms } = requestParams;
            const response = await apiService.getMemberByType(remainingParms, type);
            setData(response?.Results || []);
            setTotalRecords(response?.total_records || 0);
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
                        <h1 className="page-title">Members</h1>
                    </div>
                    <div className="ms-auto pageheader-btn">
                        <Link to={'/members/create'} className="btn btn-primary btn-icon text-white">
                            <span>
                                <i className="fa fa-plus"></i>
                            </span> Add
                        </Link>
                    </div>
                </div>
                <div className="row row-sm">
                    <div className="col-lg-12">

                        <div className="card custom-card">

                            <div className="col-12 col-lg-5">
                                <label className="col-form-label form-label">Member Type</label>
                                <div className="form-group">
                                    <select className="form-select" name="type" value={params.type}
                                        onChange={(event) => handleParamChanges({ type: event.target.value, page: 1, limit: 10 })}>
                                        <option value={null} disabled>Select Member Type</option>
                                        <option value="buyers">Buyers</option>
                                        <option value="suppliers">Suppliers</option>
                                        <option value="agents">Agents</option>
                                    </select>
                                </div>
                            </div>
                            <div className="card-body">

                                <div className="table-responsive">
                                    <Table
                                        columns={columns}
                                        data={data}
                                        params={params}
                                        handleChanges={handleParamChanges}
                                        totalCount={totalRecords}
                                        navigation={'/members'}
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
