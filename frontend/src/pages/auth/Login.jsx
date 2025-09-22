import { useSelector } from 'react-redux';
import { FormSchema } from '../../schema';
import { useApi, useForm } from '../../hooks';
import {  UtilsService, showToast } from '../../services';
import { AutocompleteInput, TextInput } from '../../components';
import { useNavigate } from 'react-router-dom';
import {  useMemo } from 'react';

export default function Login() {

  const { values, errors, isFormValid, handleMatChange, handleChange } = useForm({ db: 'shroff' }, FormSchema.login);
  const companies = useSelector(state => state.company.data);
  const navigate = useNavigate();
   const apiService=useApi();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (await isFormValid()) {
      try {

        let { Results } = await apiService.login(values);
        Results.year_range = values.accounting_year || null;
        UtilsService.setLocalStorage('user', JSON.stringify(Results));
        navigate('/sales');
      } catch (error) {
        showToast(error?.message || 'something went wrong', 'error');
      }
    }
  }

  const accountYearList = useMemo(() => {
    let { created_year } = companies.find(i => i.id === values.company_id) || {};
    return created_year ? UtilsService.accountingYearList(created_year) : [];
  }, [values.company_id, companies]); 

  
  return (
    <>

      <div className="container-fluid vh-100">
        <div className="row h-100">
          <div className="col-xxl-6 col-xl-6 col-lg-6 col-md-6 col-12 login-left">
            <div className="w-100 mw400">
              <div className="text-center logo-section ">
                <img src={new URL('../../assets/images/shroff_logo.png', import.meta.url).href} />
              </div>
              <h5 className="text-left mt-3 login-text mb-3">Login</h5>
              <form onSubmit={handleSubmit} autoComplete="off">
                <TextInput
                  label="User Name"
                  name="login"
                  value={values.login}
                  onChange={handleChange}
                  error={errors.login}
                />

                <TextInput
                  label="Password"
                  name="password"
                  type="password"
                  value={values.password}
                  onChange={handleChange}
                  error={errors.password}
                />

                <AutocompleteInput
                  label="Select Company"
                  options={companies}
                  value={values.company_id}
                  onChange={(value) => (handleMatChange("company_id", value))}
                  error={errors.company_id}
                />

                <AutocompleteInput
                  label="Select Accounting Year"
                  options={accountYearList || []}
                  value={values.accounting_year}
                  onChange={(value) => handleMatChange("accounting_year", value)}
                  error={errors.accounting_year}
                />

                <div className="mt-5 d-grid gap-2">
                  <button type='submit' className="btn btn-primary btn-block rounded-pill  btn-gradient-primary btn-lg font-weight-medium auth-form-btn">SIGN IN</button>
                </div>

              </form>
            </div>
          </div>

          <div className="col-xxl-6 col-xl-6 col-lg-6 col-md-6 col-12 login-banner">
            <h3>Welcome to</h3>
            <h2 className="shroff">Shroff Textile Exports</h2>
          </div>
        </div>
      </div>
    </>
  );
}
