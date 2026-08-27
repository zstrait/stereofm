import { Link, useHistory } from 'react-router-dom';
import { useContext, useEffect, useState } from 'react';
import AuthContext from '../auth';
import { Box, LinearProgress, Modal, Typography } from '@mui/material';

const DEMO_PROGRESS_DURATION_MS = 10000;

const demoLoadingModalStyle = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 500,
    maxWidth: 'calc(100% - 48px)',
    bgcolor: '#F4EEE0',
    borderRadius: '12px',
    boxShadow: '0 5px 15px rgba(0,0,0,0.3)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden'
};

export default function WelcomeScreen() {
    const { auth } = useContext(AuthContext);
    const history = useHistory();
    const [isSeedingDemo, setIsSeedingDemo] = useState(false);
    const [demoProgress, setDemoProgress] = useState(0);

    useEffect(() => {
        if (!isSeedingDemo) return undefined;

        const startedAt = Date.now();
        const progressTimer = setInterval(() => {
            const elapsed = Date.now() - startedAt;
            const nextProgress = Math.min((elapsed / DEMO_PROGRESS_DURATION_MS) * 100, 100);
            setDemoProgress(nextProgress);

            if (nextProgress === 100) {
                clearInterval(progressTimer);
            }
        }, 100);

        return () => clearInterval(progressTimer);
    }, [isSeedingDemo]);

    const handleDemoLogin = async () => {
        if (isSeedingDemo) return;

        setDemoProgress(0);
        setIsSeedingDemo(true);
        const loginSucceeded = await auth.loginDemoUser();
        if (!loginSucceeded) {
            setIsSeedingDemo(false);
        }
    }

    const handleGuestAccess = () => {
        if (auth.loggedIn) {
            auth.logoutUser("/songs/");
        } else {
            history.push("/songs/");
        }
    }

    return (
        <div className="welcome-container">
            <span className="welcome-title">StereoFM</span>
            <div className="welcome-logo"></div>

            <div className="welcome-buttons-container">
                <div className="welcome-buttons-row">
                    <Link to="/login" className="welcome-button">
                        Login
                    </Link>
                    <Link to="/register" className="welcome-button">
                        Create Account
                    </Link>
                </div>
                <div
                    onClick={handleDemoLogin}
                    className="welcome-button demo-button"
                    aria-disabled={isSeedingDemo}
                >
                    Use Demo Account
                </div>
                <div onClick={handleGuestAccess} className="guest-link">
                    Continue as Guest
                </div>

            </div>

            <Modal
                open={isSeedingDemo}
                aria-labelledby="demo-loading-title"
                aria-describedby="demo-loading-description"
            >
                <Box sx={demoLoadingModalStyle}>
                    <Box sx={{ bgcolor: '#4F4557', color: 'white', p: 2 }}>
                        <Typography
                            id="demo-loading-title"
                            variant="h6"
                            component="h2"
                        >
                            Seeding Demo Data
                        </Typography>
                    </Box>
                    <Box sx={{
                        p: 3,
                        background: 'linear-gradient(180deg, #F4EEE0 0%, #e6e0d4 100%)'
                    }}>
                        <Typography
                            id="demo-loading-description"
                            sx={{ color: '#5c5665', mb: 3 }}
                        >
                            Preparing songs and playlists for demo account…
                        </Typography>
                        <LinearProgress
                            variant="determinate"
                            value={demoProgress}
                            aria-label="Seeding demo data"
                            sx={{
                                height: 8,
                                borderRadius: 4,
                                bgcolor: '#d8cfd3',
                                '& .MuiLinearProgress-bar': {
                                    bgcolor: '#4F4557'
                                }
                            }}
                        />
                    </Box>
                </Box>
            </Modal>
        </div>
    )
}
