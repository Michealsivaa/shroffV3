import { DateRangePicker } from "rsuite";
import "rsuite/dist/rsuite.min.css";

const CustomDateRangePicker = ({
    value,
    onChange,
    placeholder = "Select Date Range",
    disabled = false,
    format = "dd-MM-yyyy",
    currentYrValidate = false
}) => {

    const currentYear = new Date().getFullYear();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const shouldDisableDate = (date) => {
        date.setHours(0, 0, 0, 0);
        return (
            date.getFullYear() !== currentYear || date < today
        );
    };



    return (
        <DateRangePicker
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            size="lg"
            appearance="default"
            format={format}
            className="w-100"
            cleanable
            shouldDisableDate={currentYrValidate ? shouldDisableDate : null}
        />
    );
}

export default CustomDateRangePicker;