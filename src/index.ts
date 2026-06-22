import http from "http";
import { app } from "./server/app";
import { setupSocketIO } from "./server/ws";
const PORT = process.env.PORT || 3000;
const server = http.createServer(app);
setupSocketIO(server);
server.listen(PORT, () => { console.log(`Mini Slack server running on port ${PORT}`); });