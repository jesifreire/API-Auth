import http from "k6/http";
import { check, sleep } from "k6";

export let options = {
  stages: [
    { duration: "10s", target: 10 },   
    { duration: "20s", target: 20 },   
    { duration: "10s", target: 0 },   
  ],
  thresholds: {
    http_req_duration: ["p(95)<500"], 
    http_req_failed: ["rate<0.01"],   
  },
};

export default function () {

  const loginRes = http.post(
    "http://localhost:3000/login",
    JSON.stringify({
      email: "user@test.com",
      password: "123456",
    }),
    { headers: { "Content-Type": "application/json" } }
  );

  check(loginRes, {
    "login retornou 200": (r) => r.status === 200,
    "login retornou token": (r) => r.json("token") !== undefined,
  });

  const token = loginRes.json("token");

  const protectedRes = http.get("http://localhost:3000/protected", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  check(protectedRes, {
    "rota protegida 200": (r) => r.status === 200,
    "mensagem correta": (r) =>
      r.json("message") === "Acesso autorizado",
  });

  sleep(1);
}
