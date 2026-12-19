
import {
  HandHeart,
  Search,
  Truck,
  ArrowUpRight
} from "lucide-react";

import "./HowItWorks.css";

const steps = [
  {
    number: "01",
    icon: HandHeart,
    title: "Donate surplus food",
    description:
      "Restaurants, supermarkets and caterers list their extra fresh food on FoodBridge.",
    tag: "FOR DONORS",
  },
  {
    number: "02",
    icon: Search,
    title: "Discover & reserve",
    description:
      "Verified NGOs and community kitchens discover available food and reserve what they need.",
    tag: "FOR RECIPIENTS",
  },
  {
    number: "03",
    icon: Truck,
    title: "Collect & make an impact",
    description:
      "Volunteers coordinate pickups, verify donations and help food reach the right people.",
    tag: "FOR VOLUNTEERS",
  },
];

function HowItWorks() {
  return (
    <section className="how-section" id="how-it-works">
      <div className="how-header">
        <div>
          <span className="how-eyebrow">SIMPLE. MEANINGFUL. IMPACTFUL.</span>
          <h2>
            From extra food to
            <br />
            <em>extraordinary good.</em>
          </h2>
        </div>

        <p>
          A simple connection between people who have extra
          food and organizations that need it.
        </p>
      </div>

      <div className="how-grid">
        {steps.map((step) => {
          const Icon = step.icon;

          return (
            <article className="how-card" key={step.number}>
              <div className="how-card-top">
                <span>{step.number}</span>
                <div className="how-icon">
                  <Icon size={26} />
                </div>
              </div>

              <span className="how-tag">{step.tag}</span>

              <h3>{step.title}</h3>

              <p>{step.description}</p>

              <div className="how-card-bottom">
                <span>FOODBRIDGE PROCESS</span>
                <ArrowUpRight size={19} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default HowItWorks;
