
import { HeartHandshake, Utensils, Building2, Truck } from "lucide-react";
import "./Impact.css";

const impactData = [
    {
        icon: Utensils,
        value: "12,500+",
        label: "Meals rescued",
    },
    {
        icon: HeartHandshake,
        value: "350+",
        label: "Food donors",
    },
    {
        icon: Building2,
        value: "120+",
        label: "Partner organizations",
    },
    {
        icon: Truck,
        value: "2,800+",
        label: "Successful pickups",
    },
];

function Impact() {
    return (
        <section className="impact-section">
            <div className="impact-heading">
                <span>OUR GROWING IMPACT</span>
                <h2>
                    Every meal shared makes
                    <br />
                    a <em>difference.</em>
                </h2>
                <p>
                    Together, we're building communities where good food
                    reaches people instead of landfills.
                </p>
            </div>

            <div className="impact-grid">
                {impactData.map((item, index) => {
                    const Icon = item.icon;

                    return (
                        <div className="impact-card" key={item.label}>
                            <div className="impact-icon">
                                <Icon size={24} />
                            </div>

                            <h3>{item.value}</h3>
                            <p>{item.label}</p>
                            <span className="impact-number">
                                0{index + 1}
                            </span>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

export default Impact;
