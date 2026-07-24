let socket;

export function connectAlerts(callback) {

    socket = new WebSocket("ws://127.0.0.1:8000/ws/alerts");

    socket.onmessage = (event)=>{

        callback(JSON.parse(event.data));

    };

}