
import { useEffect } from "react";
import API_BASE_URL from "./services/api.js";

function BackendTest() {

    useEffect(() => {
        console.log("Checking backend connection...");

        fetch(`${API_BASE_URL}/api/auth/register`, {
            method: "OPTIONS",
            headers: {
                "ngrok-skip-browser-warning": "true"
            }
        })
            .then((response) => {
                if (response.ok) {
                    console.log("Backend is connected successfully!");
                } else {
                    console.error(
                        "Backend responded with status:",
                        response.status
                    );
                }
            })
            .catch((error) => {
                console.error("Backend connection failed!", error);
            });

    }, []);

    return null;
}

export default BackendTest;
