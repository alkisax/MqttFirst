import axios from "axios";
import { ApiUrl } from "./constants/constants";

function App() {
  // Τα GPIO που θέλουμε να ελέγχουμε
  const pins = ["18", "19", "23", "25", "26", "builtin"];

  // Στέλνουμε HTTP POST request για το συγκεκριμένο pin
  const handleClick = async (pin: string) => {
    const response = await axios.post(
      `${ApiUrl}/api/mqtt/gpio/${pin}`,
      {
        command: "TOGGLE",
      },
    );

    // Η HTTP απάντηση του Express, όχι του ESP32
    console.log(response.data);
  };

  return (
    <div className="p-10">
      <h1 className="mb-8 text-3xl font-bold">
        ESP32 MQTT Controller
      </h1>

      <div className="grid max-w-xl grid-cols-2 gap-4">
        {pins.map((pin) => (
          <button
            key={pin}
            onClick={() => handleClick(pin)}
            className="cursor-pointer rounded-lg bg-blue-600 p-5 text-white hover:bg-blue-700"
          >
            {pin === "builtin" ? "Built-in LED" : `GPIO ${pin}`}
          </button>
        ))}
      </div>
    </div>
  );
}

export default App;