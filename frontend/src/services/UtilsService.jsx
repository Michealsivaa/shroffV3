const utils = {
    accountingYearList: (startYear) => {
        startYear = parseInt(startYear);
        const currentYear = new Date().getFullYear();
        const length = currentYear - startYear + 1;

        return Array.from({ length }, (_, i) => {
            const yearStart = startYear + i;
            const yearEnd = yearStart + 1;
            return {
                id: `${yearStart}-${yearEnd}`,
                name: `${yearStart} - ${yearEnd}`
            };
        });
    },

    setLocalStorage: (name, value) => {
        return localStorage.setItem(name, value)
    },

    getLocalStorage: (name) => {
        return localStorage.getItem(name);
    },

    getParsedLocalStorage: (name) => {
        return JSON.parse(localStorage.getItem(name));
    },

    clearStorage: () => localStorage.clear(),

    loadImage: (image) => {
        return new URL(image, import.meta.url).href;
    },

    covertToISODate: (timestamp) => {
        const localDate = new Date(timestamp);
        return localDate.toLocaleDateString("en-CA");
    },

    getLastWeekDays: () => {
        let today = new Date();
        let startDate = new Date();
        startDate.setDate(today.getDate() - 7);
        let endDate = new Date();

        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(0, 0, 0, 0);

        return [startDate, endDate];
    },

    getBadgeClass: (state) => {
        return state === 'partially linked' ? 'badge bg-info text-capitalize' : state === 'linked' ? 'badge bg-success text-capitalize' : 'badge bg-secondary text-capitalize';
    },

    convertToMonthRange: (dateArr) => {
        const input = JSON.parse(dateArr.replace(/'/g, '"'));

        const date1 = new Date(input[0]);
        const date2 = new Date(input[1]);

        const months = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];

        const day1 = date1.getDate();
        const day2 = date2.getDate();


        const month1 = months[date1.getMonth()];
        const month2 = months[date2.getMonth()];

        const year1 = date1.getFullYear();
        const year2 = date2.getFullYear();

        let range;

        if (year1 === year2 && month1 === month2 && day1 === day2) {
            range = `${day1} ${month1} ${year1}`;
        } else if (year1 === year2) {
            range = `${day1} ${month1} - ${day2} ${month2} ${year1}`;
        } else {
            range = `${day1} ${month1} ${year1} - ${day2} ${month2} ${year2}`;
        }

        return range;
    },
    convertDateToFirstDateOfMonth: (startDate) => {
        const date = new Date(startDate);
        const year = date.getUTCFullYear();
        const month = date.getUTCMonth() + 1;
        const formattedMonth = month.toString().padStart(2, '0');
        return `${year}-${formattedMonth}-01`;
    },

    convertDateToLastDateOfMonth: (endDate) => {
        const date = new Date(endDate);
        const year = date.getUTCFullYear();
        const month = date.getUTCMonth();
        const lastDate = new Date(Date.UTC(year, month + 1, 0));
        const day = lastDate.getUTCDate().toString().padStart(2, '0');
        const formattedMonth = (month + 1).toString().padStart(2, '0');
        return `${year}-${formattedMonth}-${day}`;
    },

    checkAllKeyValuesValidInArrOfObj: (arr) => {
        return arr.every(obj =>
            Object.values(obj).every(val => val !== undefined && val !== null && val !== '')
        );
    }
}

export default utils;
