import { useForm } from "../../hooks";
import { FormSchema } from "../../schema";
import { TextInput,AutocompleteInput } from '../../components';
import { memo, useEffect } from "react";
import { useSelector } from "react-redux";

function CompanyForm({ handleSubmit, initialValue }) {

  const { values, errors, handleChange, isFormValid, updateField,handleMatChange } = useForm({}, FormSchema.company_form);
  const country= useSelector(state=>state.country);
  const states= useSelector(state=>state.states);
  console.log(states)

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
          <label className="col-form-label form-label">Company Name</label>
          <TextInput
            name="name"
            value={values.name}
            onChange={handleChange}
            error={errors.name}
          />
        </div>
        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Email</label>
          <TextInput
            name="email"
            value={values.email}
            onChange={handleChange}
            error={errors.email}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Prefix</label>
          <TextInput
            name="prefix"
            value={values.prefix}
            onChange={handleChange}
            error={errors.prefix}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Website</label>
          <TextInput
            name="website"
            value={values.website}
            onChange={handleChange}
            error={errors.website}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Mobile Number</label>
          <TextInput
            name="mobile"
            type="number"
            value={values.mobile}
            onChange={handleChange}
            error={errors.mobile}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Phone Number</label>
          <TextInput
            name="phone"
            type="number"
            value={values.phone}
            onChange={handleChange}
            error={errors.phone}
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
          <label className="col-form-label form-label">Street 2</label>
          <TextInput
            name="street2"
            value={values.street2}
            onChange={handleChange}
            error={errors.street2}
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
            options={states.data ||[]}
            value={values.state_id}
            onChange={(value) => handleMatChange("state_id", value)}
            error={errors.state_id}
          />
        </div>

        <div className="col-12 col-lg-6">
          <label className="col-form-label form-label">Country</label>
          <AutocompleteInput
            placeholder="Select Country"
            options={country.data || []}
            value={values.country_id}
            onChange={(value) => handleMatChange("country_id", value)}
            error={errors.country_id}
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

export default memo(CompanyForm);