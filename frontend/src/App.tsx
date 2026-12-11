// frontend\src\App.tsx
import axios from "axios";
import { ApiUrl } from "./constants/constants";

const App = () => {
  const handleClick = async () => {
    const response = await axios.post(`${ApiUrl}/api/mqtt/hello`);
    console.log(response.data);
  };

  return (
    <div className="p-10">
      <h1 className="text-3xl font-bold">MQTT Controller</h1>

      <button
        onClick={handleClick}
        className="mt-5 cursor-pointer rounded bg-blue-600 px-4 py-2 text-white"
      >
        Test connection
      </button>
    </div>
  );
}

export default App;