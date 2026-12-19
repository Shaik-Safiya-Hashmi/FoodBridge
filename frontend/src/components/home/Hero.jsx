
import { ArrowRight, Heart, Utensils, Users } from "lucide-react";
import "./Hero.css";

function Hero() {
    return (
        <section className="hero-section" id="home">
            <div className="hero-container">

                <div className="hero-content">
                    <div className="hero-eyebrow">
                        <Heart size={15} fill="currentColor" />
                        <span>FIGHT FOOD WASTE. FEED HOPE.</span>
                    </div>

                    <h1>
                        Good food deserves
                        <br />
                        a <span>second chance.</span>
                    </h1>

                    <p className="hero-description">
                        Every day, perfectly good food goes to waste while
                        people go hungry. FoodBridge connects food donors
                        with organizations that can put that food to good use.
                    </p>

                    <div className="hero-buttons">
                        <a href="/register?role=donor" className="hero-btn-primary">
                            Donate Food <ArrowRight size={19} />
                        </a>

                        <a href="/register?role=recipient" className="hero-btn-secondary">
                            Find Food <Utensils size={18} />
                        </a>
                    </div>

                    <div className="hero-trust">
                        <div className="trust-avatars">
                            <span><Users size={15} /></span>
                            <span><Heart size={15} /></span>
                            <span><Utensils size={15} /></span>
                        </div>
                        <p>Connecting communities through food sharing</p>
                    </div>
                </div>

                <div className="hero-visual">
                    <div className="hero-image-wrapper">
                        <img
                            src="https://images.unsplash.com/photo-1547592180-85f173990554?w=1000&q=85"
                            alt="Fresh, healthy food prepared for sharing"
                            className="hero-image"
                        />

                        <div className="image-label">
                            <span className="label-dot"></span>
                            FOOD IS MEANT TO BE SHARED
                        </div>
                    </div>

                    {/* <div className="hero-floating-card">
                        <div className="floating-icon">
                            <Heart size={22} fill="currentColor" />
                        </div>
                        <div>
                            <strong>Small acts, big impact.</strong>
                            <p>Every meal shared matters.</p>
                        </div>
                    </div> */}

                    <div className="hero-decoration"></div>
                </div>

            </div>

            <div className="hero-bottom-note">
                <span>01</span>
                <span>LESS WASTE. MORE CARE. STRONGER COMMUNITIES.</span>
            </div>
        </section>
    );
}

export default Hero;
