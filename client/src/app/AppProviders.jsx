import { Provider } from "react-redux";

import store from "./store.js";

import AuthInitializer from "../features/auth/AuthInitializer.jsx";

import AccountResumeProvider from "../context/AccountResumeProvider.jsx";

const AppProviders = ({ children }) => {
  return (
    <Provider store={store}>
      <AuthInitializer />

      <AccountResumeProvider>{children}</AccountResumeProvider>
    </Provider>
  );
};

export default AppProviders;
