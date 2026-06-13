import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Webcam from 'react-webcam';
import axios from 'axios';
import * as faceapi from 'face-api.js';

const nigerianStates = [
    "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
    "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "Gombe", "Imo",
    "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos",
    "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers",
    "Sokoto", "Taraba", "Yobe", "Zamfara", "FCT (Abuja)"
];

const Register = () => {
    const navigate = useNavigate();
    const webcamRef = useRef(null);
    const livenessIntervalRef = useRef(null);
    const isTransitioningRef = useRef(false);
    const holdCountRef = useRef(0);

    // STATE MANAGEMENT 
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [modelsLoaded, setModelsLoaded] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // LIVENESS STATE 
    const [livenessStage, setLivenessStage] = useState(0); 
    const [livenessText, setLivenessText] = useState("Initializing ...");

    const [formData, setFormData] = useState({
        nin: '', surname: '', givenNames: '', sex: '', stateOfOrigin: '', dateOfBirth: '', registeredStateId: '', password: ''
    });
    
    const [imageSrc, setImageSrc] = useState(null);

    // LOAD AI MODELS ON MOUNT 
    useEffect(() => {
        const loadModels = async () => {
            try {
                await Promise.all([
                    faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
                    faceapi.nets.faceLandmark68Net.loadFromUri('/models') // Required for head movement
                ]);
                setModelsLoaded(true);
            } catch (err) {
                console.error("Failed to load models:", err);
                setError("System Error: Missing Landmark Models in /models folder.");
            }
        };
        loadModels();
        return () => clearInterval(livenessIntervalRef.current);
    }, []);

    // START LIVENESS TRACKING
    const startLivenessCheck = useCallback(() => {
        if (!webcamRef.current || !modelsLoaded) return;
        
        setLivenessStage(1);
        setLivenessText("Task 1: Slowly turn your head SIDE TO SIDE.");
        isTransitioningRef.current = false; 
        holdCountRef.current = 0; 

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
                console.log(`Nose Position Y (Up/Down): ${nosePositionY.toFixed(2)}`);

                setLivenessStage(currentStage => {
                    if (currentStage === 1) { // SIDE TO SIDE
                        //Pulled in from the extremes
                        // Requires a comfortable > 2.70 or < 2.08
                        if (nosePositionX > 2.65 || nosePositionX < 2.10) {
                            holdCountRef.current += 1; 
                            
                            if (holdCountRef.current >= 10) { 
                                isTransitioningRef.current = true; 
                                setLivenessText("Great! Pause for a second...");
                                
                                setTimeout(() => {
                                    setLivenessText("Task 2: Look slightly UP and DOWN.");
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
                        // 1. Keep the blinders (stops side-to-side from cheating)
                        const isFacingForward = (nosePositionX > 2.05 && nosePositionX < 2.75);

                        if (isFacingForward) {
                            if (nosePositionY > 0.49 || nosePositionY < 0.31) {
                                holdCountRef.current += 1;  
                                
                                // Dropped to 6 frames for a faster, more comfortable hold
                                if (holdCountRef.current >= 6) { 
                                    isTransitioningRef.current = true; 
                                    setLivenessText("LIVENESS VERIFIED! Look straight at the camera to capture.");
                                    clearInterval(livenessIntervalRef.current); 
                                    
                                    setTimeout(() => {
                                        setLivenessStage(4); // Remember: Stage 3 in Login.jsx
                                        isTransitioningRef.current = false; 
                                    }, 1500); 
                                } else {
                                    setLivenessText(`Hold that nod... (${holdCountRef.current}/6)`);
                                }
                            } else {
                                holdCountRef.current = 0;
                                setLivenessText("Task 2: Look significantly UP or DOWN.");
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

    // BULLETPROOF CAMERA MOUNT CHECKER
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

    //  HANDLERS 
    const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleNextStep = async (e) => {
        e.preventDefault();
        
        if (!formData.nin || !formData.surname || !formData.password || !formData.registeredStateId || !formData.dateOfBirth) {
            setError('Please fill in all required fields.'); return;
        }
        
        if (!/^\d{11}$/.test(formData.nin)) {
            setError('Invalid NIN: Your NIN must be exactly 11 digits long.'); return;
        }

        const birthDate = new Date(formData.dateOfBirth);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }

        if (age < 18) {
            setError(`You must be at least 18 years old to register. Calculated age: ${age}.`); return;
        }

        // STATE ID VALIDATION LOGIC
        const stateIdNumber = parseInt(formData.registeredStateId, 10);
        if (isNaN(stateIdNumber) || stateIdNumber < 1 || stateIdNumber > 36) {
            setError('Invalid State ID: Please enter a valid Voting State ID between 1 and 36.'); return;
        }

        setIsLoading(true); setError(''); setMessage('');

        try {
            await axios.get(`https://localhost:7138/api/voter/check-nin/${formData.nin}`);
            setStep(2);
        } catch (err) {
            let errorMessage = 'Failed to verify NIN.';
            if (err.response?.data) {
                if (typeof err.response.data === 'string') errorMessage = err.response.data;
                else if (err.response.data.message) errorMessage = err.response.data.message;
            }
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handlePrevStep = () => {
        setStep(1); setError(''); setMessage(''); setImageSrc(null); setLivenessStage(0); clearInterval(livenessIntervalRef.current);
    };

    const captureAndCrop = useCallback(async () => {
        if (livenessStage !== 4) {
            setError("You must pass the liveness check before capturing!"); return;
        }

        setError('');
        const rawImageSrc = webcamRef.current.getScreenshot();
        const img = document.createElement('img');
        img.src = rawImageSrc;

        img.onload = async () => {
            const detection = await faceapi.detectSingleFace(img, new faceapi.TinyFaceDetectorOptions());
            if (detection) {
                const extractedFaces = await faceapi.extractFaces(img, [detection]);
                setImageSrc(extractedFaces[0].toDataURL('image/jpeg'));
                setMessage("Official Biometric Capture Secured!");
            } else {
                setError("No face detected during capture. Please try again.");
            }
        };
    }, [webcamRef, livenessStage]);

    const retakePhoto = () => {
        setImageSrc(null); setMessage(''); setError(''); setLivenessStage(0);
        setTimeout(startLivenessCheck, 500); 
    };

    const handleInjectGovRecord = async () => {
        if (!imageSrc) return;
        setIsLoading(true); setError(''); setMessage('');
        try {
            await axios.post('https://localhost:7138/api/voter/seed-gov-db', {
                ...formData, registeredStateId: parseInt(formData.registeredStateId), facialTemplateBase64: imageSrc.split(',')[1]
            });
            setMessage('Government Record Successfully Injected! You can now verify and register.');
        } catch (err) { setError(err.response?.data?.message || err.response?.data || 'Failed to inject record.'); } 
        finally { setIsLoading(false); }
    };

    const handleRegister = async () => {
        if (!imageSrc) return;
        setIsLoading(true); setError(''); setMessage('');
        try {
            await axios.post('https://localhost:7138/api/voter/register', {
                ...formData, registeredStateId: parseInt(formData.registeredStateId), facialTemplateBase64: imageSrc.split(',')[1]
            });
            setMessage('Registration Successful! Redirecting to login...');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) { setError(err.response?.data?.message || err.response?.data || 'Verification failed.'); } 
        finally { setIsLoading(false); }
    };

    // DYNAMIC MAX DATE CALCULATION
    const today = new Date();
    const todayFormatted = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    const inputStyle = { width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: '#fff' };
    const labelStyle = { display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' };

    return (
        <div className="register-container" style={{ maxWidth: '600px', margin: '50px auto', padding: '30px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', borderRadius: '8px', backgroundColor: '#fff' }}>
            <h2 style={{ textAlign: 'center', color: '#008751', marginBottom: '20px' }}>Voter Registration</h2>
            
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '25px', fontSize: '14px' }}>
                <span style={{ fontWeight: step === 1 ? 'bold' : 'normal', color: step === 1 ? '#008751' : '#ccc' }}>1. Personal Details</span>
                <span style={{ margin: '0 15px', color: '#ccc' }}>&rarr;</span>
                <span style={{ fontWeight: step === 2 ? 'bold' : 'normal', color: step === 2 ? '#008751' : '#ccc' }}>2. Biometric Enrollment</span>
            </div>

            {error && <div style={{ color: '#d9534f', backgroundColor: '#fdf7f7', padding: '10px', borderRadius: '4px', textAlign: 'center', marginBottom: '15px', border: '1px solid #d9534f' }}>{error}</div>}
            {message && <div style={{ color: '#008751', backgroundColor: '#eef8f3', padding: '10px', borderRadius: '4px', textAlign: 'center', marginBottom: '15px', border: '1px solid #008751' }}>{message}</div>}

            {step === 1 && (
                <form onSubmit={handleNextStep}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '25px', marginBottom: '10px' }}>
                        <div>
                            <label style={labelStyle}>NIN:</label>
                            <input type="text" name="nin" value={formData.nin} onChange={(e) => setFormData({ ...formData, nin: e.target.value.replace(/[^0-9]/g, '') })} required maxLength="11" inputMode="numeric" style={inputStyle} />
                        </div>
                        <div>
                            <label style={labelStyle}>Surname:</label>
                            <input type="text" name="surname" value={formData.surname} onChange={(e) => setFormData({ ...formData, surname: e.target.value.replace(/[^A-Za-z\s-]/g, '') })} required style={inputStyle} />
                        </div>
                        <div>
                            <label style={labelStyle}>Given Names:</label>
                            <input type="text" name="givenNames" value={formData.givenNames} onChange={(e) => setFormData({ ...formData, givenNames: e.target.value.replace(/[^A-Za-z\s-]/g, '') })} required style={inputStyle} />
                        </div>
                        <div>
                            <label style={labelStyle}>Sex:</label>
                            <select name="sex" value={formData.sex} onChange={handleInputChange} required style={inputStyle}><option value="">Select...</option><option value="Male">Male</option><option value="Female">Female</option></select>
                        </div>
                        <div>
                            <label style={labelStyle}>Date of Birth:</label>
                            <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleInputChange} required max={todayFormatted} style={inputStyle} />
                        </div>
                        <div>
                            <label style={labelStyle}>State of Origin:</label>
                            <select name="stateOfOrigin" value={formData.stateOfOrigin} onChange={handleInputChange} required style={inputStyle}><option value="">Select State...</option>{nigerianStates.map((state) => (<option key={state} value={state}>{state}</option>))}</select>
                        </div>
                        <div>
                            <label style={labelStyle}>Voting State ID:</label>
                            {/* Added min="1" and max="36" attributes here */}
                            <input type="number" name="registeredStateId" placeholder="e.g. 24" value={formData.registeredStateId} onChange={handleInputChange} required min="1" max="36" style={inputStyle} />
                        </div>
                    </div>
                    
                    <div style={{ marginBottom: '25px' }}>
                        <label style={labelStyle}>Create Secure Password:</label>
                        <input type="password" name="password" value={formData.password} onChange={handleInputChange} required style={inputStyle} />
                    </div>

                    <button type="submit" disabled={isLoading} style={{ width: '100%', padding: '12px', backgroundColor: isLoading ? '#ccc' : '#008751', color: 'white', border: 'none', borderRadius: '4px', cursor: isLoading ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}>
                        {isLoading ? 'Checking Eligibility...' : 'Proceed to Biometric Enrollment \u2192'}
                    </button>
                </form>
            )}

            {step === 2 && (
                <div>
                    {!modelsLoaded && <p style={{ textAlign: 'center', color: '#e6a800' }}>Loading Biometric Models...</p>}
                    
                    <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                        {!imageSrc ? (
                            <>
                                <div style={{ backgroundColor: livenessStage === 4 ? '#e6ffe6' : '#fff3cd', padding: '10px', borderRadius: '4px', marginBottom: '15px', fontWeight: 'bold', color: livenessStage === 4 ? '#008751' : '#856404', border: `2px solid ${livenessStage === 4 ? '#008751' : '#ffeeba'}` }}>
                                    {livenessText}
                                </div>

                                <div style={{ width: '280px', height: '280px', borderRadius: '50%', overflow: 'hidden', margin: '0 auto', border: `6px solid ${livenessStage === 4 ? '#008751' : '#e6a800'}`, position: 'relative', backgroundColor: '#000', transition: 'border-color 0.3s' }}>
                                    <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" style={{ width: '150%', height: '150%', objectFit: 'cover', position: 'absolute', top: '-25%', left: '-25%' }} />
                                </div>
                                
                                <button onClick={captureAndCrop} disabled={livenessStage !== 4} style={{ marginTop: '20px', width: '100%', padding: '12px', backgroundColor: livenessStage === 4 ? '#008751' : '#ccc', color: 'white', border: 'none', borderRadius: '4px', cursor: livenessStage === 4 ? 'pointer' : 'not-allowed', fontWeight: 'bold' }}>
                                    {livenessStage === 4 ? 'Capture Face ID' : 'Complete Liveness Tasks to Capture'}
                                </button>
                            </>
                        ) : (
                            <>
                                <p style={{ fontSize: '12px', color: '#666' }}>Cropped Result (Template):</p>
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
                        <button onClick={handleInjectGovRecord} disabled={isLoading || !imageSrc} style={{ padding: '10px', backgroundColor: (!imageSrc || isLoading) ? '#ccc' : '#e6a800', color: 'black', border: 'none', borderRadius: '4px', cursor: (!imageSrc || isLoading) ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}>
                            {isLoading ? 'Processing...' : '1. Inject Government Record'}
                        </button>
                        
                        <button onClick={handleRegister} disabled={isLoading || !imageSrc} style={{ padding: '10px', backgroundColor: (!imageSrc || isLoading) ? '#ccc' : '#008751', color: 'white', border: 'none', borderRadius: '4px', cursor: (!imageSrc || isLoading) ? 'not-allowed' : 'pointer', fontWeight: 'bold' }}>
                            {isLoading ? 'Verifying...' : '2. Verify & Register to Vote'}
                        </button>

                        <button onClick={handlePrevStep} disabled={isLoading} style={{ padding: '10px', backgroundColor: 'transparent', color: '#555', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
                            &larr; Back to Personal Details
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Register;