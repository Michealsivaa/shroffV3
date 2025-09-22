import { Autocomplete, TextField, Checkbox, Box } from "@mui/material";
import { memo, useMemo } from "react";

const MultiSelectAutoInput = ({
  label,
  name = "name",
  options = [],
  value = [],
  onChange,
  error,
  placeholder,
  readOnly
}) => {
  const safeValue = Array.isArray(value) ? value : []; 

  const isAllSelected = useMemo(() => {
    const optionIds = options.map(opt => opt.id);
    return optionIds.length > 0 && optionIds.every(id => safeValue.includes(id));
  }, [options, safeValue]);

  const selectedValues = useMemo(() => {
    return options.filter(opt => safeValue.includes(opt.id));
  }, [options, safeValue]);


 const handleSelectChange = (event, newValues = []) => {
  if (!Array.isArray(newValues)) return onChange([]);

  const isSelectAllClicked = newValues.some(v => v.id === "all");
  if (isSelectAllClicked) {
    if (isAllSelected) {
      onChange([]);
    } else {
      const allIds = options.map(opt => opt.id);
      onChange(allIds);
    }
  } else {
    const filtered = newValues.filter(v => v.id !== "all");
    onChange(filtered.map(item => item.id));
  }
};


  const enhancedOptions = useMemo(() => {
    if (options.length === 0) return [];
    return [{ id: "all", [name]: "Select All" }, ...options];
  }, [options, name]);

  return (
    <Autocomplete
      multiple
      options={enhancedOptions}
      getOptionLabel={(option) => option[name]}
      disableCloseOnSelect
      value={selectedValues}
      disabled={readOnly}
      onChange={handleSelectChange}
      isOptionEqualToValue={(opt, val) => opt.id === val.id}
      renderOption={(props, option, { selected }) => (
        <li {...props}>
          <Checkbox
            style={{ marginRight: 8 }}
            checked={option.id === "all" ? isAllSelected : safeValue.includes(option.id)}
          />
          {option[name]}
        </li>
      )}
      renderTags={(selected) => (
        <Box
          sx={{
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "block",
            width: "100%"
          }}
        >
          {selected.map((option) => option[name]).join(', ')}
        </Box>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          variant="outlined"
          error={!!error}
          helperText={error}
          size="small"
        />
      )}
      className="mb-3"
    />
  );
};

export default memo(MultiSelectAutoInput);
