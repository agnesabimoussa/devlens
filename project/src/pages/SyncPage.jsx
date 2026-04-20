import { useState } from "react";
import React from "react";
// import { useNavigate } from "react-router-dom";
import {useNavigate} from 'react-router-dom';
import {useLocation} from 'react-router-dom';
// import { useLocation } from "react-router-dom";
// import { TailSpin } from "react-loader-spinner";
import styles from "./SyncPage.module.css";
import Header from "../components/Header";

export default function SyncPage() {
  const navigate = useNavigate();
  const [isLoading, setLoading] = useState(true);
  const location = useLocation();
  const { token, scopes, public_repos, private_repos, login, name, profile } =
    location.state || {};
  //to be removed
  console.log(token);
  console.log(scopes);
  console.log(public_repos);
  console.log(private_repos);
  console.log(login);
  console.log(name);
  console.log(profile);
  // call to api endpoint in c# backend

  return (
    <main className={styles.page}>
      <Header />
      <section className={styles.content}>
        {/* loading spinner here */}
        {isLoading && (
          <div className={styles.loadingCard}>
            <p className={styles.message}>
              Connecting to GitHub and loading your profile...
            </p>
            {/* <TailSpin
              height={42}
              width={42}
              color="#6ec8ff"
              ariaLabel="loading"
              wrapperClass={styles.spinner}
            /> */}
          </div>
        )}
      </section>
    </main>
  );
}