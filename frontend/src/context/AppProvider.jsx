import { LoadingProvider } from "./LoaderContext";

const AppProvider = ({ children }) => {
    return (
        <LoadingProvider>{children}</LoadingProvider>
    );
};

export default AppProvider;
