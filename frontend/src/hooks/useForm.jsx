import { useState, useCallback } from "react";
import { ValidationService } from "../services";

const useForm = (initialValues, schema) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const updateValueOnChange = useCallback(async (name, value) => {
    setValues((prevValues) => ({ ...prevValues, [name]: value }));

    const errorMessage = await ValidationService.validateField(schema, name, value);
    setErrors((prevErrors) => ({ ...prevErrors, [name]: errorMessage }));
  }, [schema]);


  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    updateValueOnChange(name, value);
  }, [updateValueOnChange]);


  const handleMatChange = useCallback((name, value) => {
    updateValueOnChange(name, value);
  }, [updateValueOnChange]);


  const updateField = useCallback((updateValue) => {
    setValues((prev) => ({ ...prev, ...updateValue }));
  }, []);

  const resetState = useCallback(() => {
    setValues({});
    setErrors({});
}, [setValues, setErrors]);

  const isFormValid = useCallback(async () => {
    const formErrors = await ValidationService.validateForm(schema, values);

    if (Object.keys(formErrors).length === 0) {
      setErrors({});
      return true;
    } else {
      setErrors(formErrors);
      return false;
    }
  }, [schema, values]);

  return {
    values,
    errors,
    handleChange,
    updateField,
    isFormValid,
    handleMatChange,
    resetState
  };
};

export default useForm;
