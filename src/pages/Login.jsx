import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Webcam from 'react-webcam';
import axios from 'axios';
import * as faceapi from 'face-api.js';

const Login = () => {
    const navigate = useNavigate();
    const webcamRef = useRef(null);

    // --- NEW REFS FOR LIVENESS ---
    const livenessIntervalRef = useRef(null);
    const isTransitioningRef = useRef(false);
    const holdCountRef = useRef(0);

    // STATE MANAGEMENT
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [modelsLoaded, setModelsLoaded] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // --- NEW STATE FOR LIVENESS ---
    const [livenessStage, setLivenessStage] = useState(0);
    const [livenessText, setLivenessText] = useState("");

    const [formData, setFormData] = useState({
        nin: '',
        password: ''
    });

    const [imageSrc, setImageSrc] = useState(null);

    // LOAD AI MODELS ON MOUNT
    useEffect(() => {
        const loadModels = async () => {
            try {
                await Promise.all([
                    faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
                    faceapi.nets.faceLandmark68Net.loadFromUri('/models')
                ]);
                setModelsLoaded(true);
            } catch (err) {
                console.error("Failed to load AI models:", err);
                setError("System Error: Failed to load biometric models. Please check your /models folder.");
            }
        };
        loadModels();

        return () => {
            if (livenessIntervalRef.current) clearInterval(livenessIntervalRef.current);
        };
    }, []);

    // --- LIVENESS TRACKING LOGIC (Perfectly Synced with Register.jsx) ---
    const startLivenessCheck = useCallback(() => {
        if (!webcamRef.current || !modelsLoaded) return;

        setLivenessStage(1);
        setLivenessText("Task 1: Slowly turn your head SIDE TO SIDE.");
        isTransitioningRef.current = false;
        holdCountRef.current = 0;

        if (livenessIntervalRef.current) clearInterval(livenessIntervalRef.current);

        livenessIntervalRef.current = setInterval(async () => {
            if (isTransitioningRef.current) return;

            if (!webcamRef.current || !webcamRef.current.video) return;
            const video = webcamRef.current.video;
            if (video.readyState !== 4) return;

            const options = new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.2, inputSize: 320 });
            const detection = await faceapi.detectSingleFace(video, options).withFaceLandmarks();

            if (detection) {
                const points = detection.landmarks.positions;
                const noseTip = points[30];
                const leftEyeOuter = points[36];
                const rightEyeOuter = points[45];
                const betweenEyes = points[27];
                const chin = points[8];

                const eyeDistance = Math.abs(rightEyeOuter.x - leftEyeOuter.x);
                const nosePositionX = Math.abs(noseTip.x - leftEyeOuter.x) / eyeDistance;

                const faceHeight = Math.abs(chin.y - betweenEyes.y);
                const nosePositionY = Math.abs(noseTip.y - betweenEyes.y) / faceHeight;

                setLivenessStage(currentStage => {
                    if (currentStage === 1) { // SIDE TO SIDE
                        // Synced X-axis thresholds
                        if (nosePositionX > 2.65 || nosePositionX < 2.10) {
                            holdCountRef.current += 1;
                            if (holdCountRef.current >= 10) {
                                isTransitioningRef.current = true;
                                setLivenessText("Great! Pause for a second...");
                                setTimeout(() => {
                                    setLivenessText("Task 2: Look significantly UP or DOWN.");
                                    setLivenessStage(2);
                                    isTransitioningRef.current = false;
                                    holdCountRef.current = 0;
                                }, 2000);
                            } else {
                                setLivenessText(`Hold it right there... (${holdCountRef.current}/10)`);
                            }
                        } else {
                            holdCountRef.current = 0;
                            setLivenessText("Task 1: Slowly turn your head SIDE TO SIDE.");
                        }
                    }
                    else if (currentStage === 2) { // UP AND DOWN
                        // The "Blinders" to prevent side-to-side cheating
                        const isFacingForward = (nosePositionX > 2.05 && nosePositionX < 2.75);

                        if (isFacingForward) {
                            // Synced Y-axis thresholds (0.49 / 0.31)
                            if (nosePositionY > 0.49 || nosePositionY < 0.31) {
                                holdCountRef.current += 1;

                                // Synced 6-frame hold
                                if (holdCountRef.current >= 6) {
                                    isTransitioningRef.current = true;
                                    setLivenessText("LIVENESS VERIFIED! Look straight at the camera to capture.");
                                    clearInterval(livenessIntervalRef.current);

                                    setTimeout(() => {
                                        setLivenessStage(3); // Stage 3 unlocks the Capture button in Login!
                                        isTransitioningRef.current = false;
                                    }, 1500);
                                } else {
                                    setLivenessText(`Hold that nod... (${holdCountRef.current}/6)`);
                                }
                            } else {
                                holdCountRef.current = 0;
                                setLivenessText("Task 2: Look slightly UP or DOWN.");
                            }
                        } else {
                            holdCountRef.current = 0;
                            setLivenessText("Please keep your face straight while nodding.");
                        }
                    }
                    return currentStage;
                });
            } else {
                setLivenessText("Face not detected. Ensure your whole head is in the frame.");
                holdCountRef.current = 0;
            }
        }, 300);
    }, [modelsLoaded]);

    // Automatically start liveness when entering Step 2
    useEffect(() => {
        if (step === 2 && modelsLoaded && !imageSrc && livenessStage === 0) {
            const waitForCamera = setInterval(() => {
                if (webcamRef.current && webcamRef.current.video && webcamRef.current.video.readyState === 4) {
                    clearInterval(waitForCamera);
                    startLivenessCheck();
                }
            }, 500);
            return () => clearInterval(waitForCamera);
        }
    }, [step, modelsLoaded, imageSrc, livenessStage, startLivenessCheck]);


    // HANDLERS
    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleNextStep = async (e) => {
        e.preventDefault();
        if (!formData.nin || !formData.password) {
            setError('Please enter both your NIN and Password.');
            return;
        }

        if (!/^\d{11}$/.test(formData.nin)) {
            setError('Invalid NIN: Your NIN must be exactly 11 digits long.');
            return;
        }

        setIsLoading(true);
        setError('');
        setMessage('');

        try {
            await axios.post('https://localhost:7138/api/voter/verify-credentials', {
                nin: formData.nin,
                password: formData.password
            });

            setStep(2);
            setLivenessStage(0);
        } catch (err) {
            let errorMessage = 'Invalid NIN or Password. Please try again.';

            if (err.response?.data) {
                if (typeof err.response.data === 'string') {
                    errorMessage = err.response.data;
                } else if (err.response.data.message) {
                    errorMessage = err.response.data.message;
                } else if (err.response.data.title) {
                    errorMessage = err.response.data.title;
                }
            }

            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handlePrevStep = () => {
        setStep(1);
        setError('');
        setMessage('');
        setImageSrc(null);
        setLivenessStage(0);
        if (livenessIntervalRef.current) clearInterval(livenessIntervalRef.current);
    };

    const captureAndCrop = useCallback(async () => {
        if (livenessStage !== 3) {
            setError("You must pass the liveness check before capturing!");
            return;
        }

        setError('');
        const rawImageSrc = webcamRef.current.getScreenshot();

        const img = document.createElement('img');
        img.src = rawImageSrc;

        img.onload = async () => {
            const detection = await faceapi.detectSingleFace(img, new faceapi.TinyFaceDetectorOptions());

            if (detection) {
                const extractedFaces = await faceapi.extractFaces(img, [detection]);
                const faceCanvas = extractedFaces[0];
                const croppedFaceImage = faceCanvas.toDataURL('image/jpeg');

                setImageSrc(croppedFaceImage);
                setMessage("Face detected successfully.");
            } else {
                setError("No face detected. Please position your face inside the circle and ensure good lighting.");
            }
        };
    }, [webcamRef, livenessStage]);

    const retakePhoto = () => {
        setImageSrc(null);
        setMessage('');
        setError('');
        setLivenessStage(0);
        setTimeout(startLivenessCheck, 500);
    };

    // FINAL LOGIN SUBMISSION
    const handleLogin = async () => {
        if (!imageSrc) return;

        setIsLoading(true);
        setError('');
        setMessage('');

        try {
            const cleanBase64 = imageSrc.split(',')[1];

            const response = await axios.post('https://localhost:7138/api/voter/login', {
                nin: formData.nin,
                password: formData.password,
                facialTemplateBase64: cleanBase64
            });

            if (response.data && response.data.token) {
                localStorage.setItem('voterToken', response.data.token);
            }

            setMessage('Biometric Verification Successful! Accessing secure ballot...');

            setTimeout(() => {
                navigate('/dashboard');
            }, 1500);

        } catch (err) {
            setError(err.response?.data?.message || err.response?.data || 'Login failed. Invalid credentials or biometric mismatch.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container" style={{ maxWidth: '500px', margin: '50px auto', padding: '30px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', borderRadius: '8px', backgroundColor: '#fff' }}>
            <h2 style={{ textAlign: 'center', color: '#008751', marginBottom: '20px' }}>Voter Login</h2>

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '25px', fontSize: '14px' }}>
                <span style={{ fontWeight: step === 1 ? 'bold' : 'normal', color: step === 1 ? '#008751' : '#ccc' }}>1. Credentials</span>
                <span style={{ margin: '0 15px', color: '#ccc' }}>&mdash;</span>
                <span style={{ fontWeight: step === 2 ? 'bold' : 'normal', color: step === 2 ? '#008751' : '#ccc' }}>2. Face ID</span>
            </div>

            {error && <div style={{ color: '#d9534f', backgroundColor: '#fdf7f7', padding: '10px', borderRadius: '4px', textAlign: 'center', marginBottom: '15px', border: '1px solid #d9534f' }}>{error}</div>}
            {message && <div style={{ color: '#008751', backgroundColor: '#eef8f3', padding: '10px', borderRadius: '4px', textAlign: 'center', marginBottom: '15px', border: '1px solid #008751' }}>{message}</div>}

            {step === 1 && (
                <form onSubmit={handleNextStep}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>NIN:</label>
                        <input
                            type="text"
                            name="nin"
                            value={formData.nin}
                            onChange={(e) => {
                                const onlyNums = e.target.value.replace(/[^0-9]/g, '');
                                setFormData({ ...formData, nin: onlyNums });
                            }}
                            required
                            maxLength="11"
                            inputMode="numeric"
                            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                        />
                    </div>
                    <div style={{ marginBottom: '25px' }}>
                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Password:</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            required
                            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}
                        />
                    </div>
                    <button type="submit" disabled={isLoading} style={{ width: '100%', padding: '12px', backgroundColor: isLoading ? '#ccc' : '#008751', color: 'white', border: 'none', borderRadius: '4px', cursor: isLoading ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}>
                        {isLoading ? 'Verifying Credentials...' : 'Proceed to Biometrics \u2192'}
                    </button>
                </form>
            )}

            {step === 2 && (
                <div>
                    {!modelsLoaded && <p style={{ textAlign: 'center', color: '#e6a800' }}>Loading Biometric AI...</p>}

                    <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                        {!imageSrc ? (
                            <>
                                <div style={{ backgroundColor: livenessStage === 3 ? '#e6ffe6' : '#fff3cd', padding: '10px', borderRadius: '4px', marginBottom: '15px', fontWeight: 'bold', color: livenessStage === 3 ? '#008751' : '#856404', border: `2px solid ${livenessStage === 3 ? '#008751' : '#ffeeba'}` }}>
                                    {livenessText}
                                </div>

                                <div style={{
                                    width: '280px', height: '280px', borderRadius: '50%', overflow: 'hidden', margin: '0 auto',
                                    border: `6px solid ${livenessStage === 3 ? '#008751' : '#e6a800'}`, position: 'relative', backgroundColor: '#000', transition: 'border-color 0.3s'
                                }}>
                                    <Webcam
                                        audio={false}
                                        ref={webcamRef}
                                        screenshotFormat="image/jpeg"
                                        style={{ width: '150%', height: '150%', objectFit: 'cover', position: 'absolute', top: '-25%', left: '-25%' }}
                                    />
                                </div>

                                <button onClick={captureAndCrop} disabled={livenessStage !== 3} style={{ marginTop: '20px', width: '100%', padding: '12px', backgroundColor: livenessStage === 3 ? '#008751' : '#ccc', color: 'white', border: 'none', borderRadius: '4px', cursor: livenessStage === 3 ? 'pointer' : 'not-allowed', fontWeight: 'bold' }}>
                                    {livenessStage === 3 ? 'Capture Face ID' : 'Complete Liveness Tasks to Capture'}
                                </button>
                            </>
                        ) : (
                            <>
                                <p style={{ fontSize: '12px', color: '#666' }}> Cropped Result (Background Removed):</p>
                                <div style={{ display: 'inline-block', border: '3px solid #008751', borderRadius: '8px', overflow: 'hidden', marginBottom: '10px' }}>
                                    <img src={imageSrc} alt="Cropped face" style={{ display: 'block', maxHeight: '200px' }} />
                                </div>
                                <button onClick={retakePhoto} style={{ width: '100%', padding: '10px', backgroundColor: '#666', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                                    Retake Photo
                                </button>
                            </>
                        )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <button onClick={handleLogin} disabled={isLoading || !imageSrc} style={{ padding: '12px', backgroundColor: (!imageSrc || isLoading) ? '#ccc' : '#008751', color: 'white', border: 'none', borderRadius: '4px', cursor: (!imageSrc || isLoading) ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}>
                            {isLoading ? 'Authenticating...' : 'Secure Login'}
                        </button>
                        <button onClick={handlePrevStep} disabled={isLoading} style={{ padding: '10px', backgroundColor: 'transparent', color: '#555', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
                            &larr; Back to Credentials
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Login;