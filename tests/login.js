import http from "k6/http";
import { check, sleep } from "k6";

export let options={vus:20,duration:"30s"};

export default function(){
 const res=http.post("http://localhost:3000/login",
  JSON.stringify({email:"user@test.com",password:"123456"}),
  {headers:{"Content-Type":"application/json"}});
 check(res,{"status 200":r=>r.status===200,"tem token":r=>r.json("token")});
 sleep(1);
}