import { useForm } from "../../hooks";
import { FormSchema } from "../../schema";
import { UtilsService } from "../../services";
import { TextInput, AutocompleteInput } from '../../components';
import { memo, useEffect } from "react";
import { useSelector } from "react-redux";
import { Company } from "../../redux/slices";

function BankForm({ handleSubmit, initialValue }) {

  let user = UtilsService.getParsedLocalStorage('user');
  const { values, errors, handleChange, isFormValid, updateField, handleMatChange } = useForm({ company_id: user.company_id }, FormSchema.bank_details);
  const banks = useSelector(state => state.masterBank);
  const country = useSelector(state => state.country);
  const states = useSelector(state => state.states); 
  console.log(country)


  useEffect(() => {
    if (initialValue) {
      updateField(initialValue);
    }
  }, [initialValue, updateField]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (await isFormValid()) {
      handleSubmit(values);
    }
  }

  return (
    <form onSubmit={handleSave} autoComplete="off">
      <div className="row">
        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Bank</label>
          <AutocompleteInput
            placeholder="Select Bank"
            options={banks.data}
            value={values.bank_id}
            onChange={(value) => handleMatChange("bank_id", value)}
            error={errors.bank_id}
          />
        </div>
        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Bank Name (alias)</label>
          <TextInput
            name="name"
            value={values.name}
            onChange={handleChange}
            error={errors.name}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Account Number</label>
          <TextInput
            name="acc_num"
            value={values.acc_num}
            onChange={handleChange}
            error={errors.acc_num}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">IFSC Code</label>
          <TextInput
            name="ifsc_code"
            value={values.ifsc_code}
            onChange={handleChange}
            error={errors.ifsc_code}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Street</label>
          <TextInput
            name="street"
            value={values.street}
            onChange={handleChange}
            error={errors.street}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Street 1</label>
          <TextInput
            name="street1"
            value={values.street1}
            onChange={handleChange}
            error={errors.street1}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">City</label>
          <TextInput
            name="city"
            value={values.city}
            onChange={handleChange}
            error={errors.city}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">State</label>
          <AutocompleteInput
            placeholder="Select State"
            options={states.data}
            value={values.states}
            onChange={(value) => handleMatChange("states", value)}
            error={errors.state}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Country</label>
          <AutocompleteInput
             placeholder="Select Country"
            options={country.data}
            value={values.country}
            onChange={(value) => handleMatChange("country", value)}
            error={errors.country}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">ZIP Code</label>
          <TextInput
            name="zip"
            type="number"
            value={values.zip}
            onChange={handleChange}
            error={errors.zip}
          />
        </div>
      </div>
      <div className="submit-btn ms-auto d-flex justify-content-end">
        <button type="submit" className="btn btn-primary mt-1">Save</button>
      </div>
    </form>

  )
}

export default memo(BankForm);