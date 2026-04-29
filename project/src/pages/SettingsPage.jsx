import styles from './SettingsPage.module.css';
import Navbar from '../components/Navbar';
import {Title, Text} from '@tremor/react';

export default function SettingsPage() {
    return (
        <main className={styles.page}>
            <Navbar />
            <Title> Settings </Title>
            <Text> Manage your account, token, preferences and repositories </Text>
        </main>
    );
}