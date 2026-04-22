"use client"
import { useEffect, useState, FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/browser-client";
import { Database } from "@/lib/supabase";
import toast, { Toaster }from "react-hot-toast";
import  Swal from "sweetalert2"
import "sweetalert2/dist/sweetalert2.min.css"
import Link from "next/link";
import { useRouter } from "next/navigation";

type PredictionInt = Database ["public"]["Tables"]["predictions"]["Row"]
type PredictionInsert = Database ["public"]["Tables"]["predictions"]["Insert"]
const supabase = getSupabaseBrowserClient();

export default function Home() {

  const router = useRouter();
  const [prediction, setprediction] = useState<PredictionInt[]>([])
  const [form, setform] = useState<PredictionInsert>({
    captured_at: "",
    latitude: 0,
    longitude: 0,
    location_id: 0,
    snail_type: "",
  })

  useEffect(() => { fetchPrediction() }, []);

  function resetForm() {
    setform({ captured_at:"", latitude:0, longitude:0, location_id:0, snail_type: ""})
  }

  async function handleSignOut() {
      await supabase.auth.signOut();
      router.push("/");
    }
  
    useEffect(() => {
            const {data : listener} = supabase.auth.onAuthStateChange((_event, session) => {
              if (!session) {
                router.push("/");
              }
            });
            return () => listener.subscription.unsubscribe();
          }, []);

  //Fetch Prediction Data
    async function fetchPrediction() {
    const {data,error} = await supabase
    .from("predictions")
    .select("*")
    if (error) {
      toast.error(`Failed to read data ${error.message}`)
    } else {
      setprediction (data)
    }
  }

  //Handle Form Submit
  async function handleFormSubmit(Event: FormEvent<HTMLFormElement>) {
    Event.preventDefault()
      //Add
      const {error} = await supabase
      .from("predictions")
      .insert([form])
        if (error) {
          toast.error(`Failed to create ${error.message}`)
        } else {
          toast.success("Added successfully")
          resetForm();
          fetchPrediction();
        }
  }
  //Handle Prediction Delete
  async function predictionDelete(ID: number){
    const result = await Swal.fire({
      title: "Delete Prediction",
      text: "are you sure to delete prediction?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#35d630ff",
      cancelButtonColor: "#d63b30ff",
      confirmButtonText: "Yes"
    })
    if(result.isConfirmed) {
      const {error} = await supabase.from("predictions").delete().eq("predictionID", ID)
      if (error) {
        toast.error("Failed to delete prediction")
      } else {
        toast.success("Prediction deleted successfully")
        fetchPrediction()
      }
    }
  }
  return (
    <>
    <div className="container my-5">
      <Link href="/location" className="btn btn-primary mb-3 me-2">Location Page</Link>
      <Link href="/snail" className="btn btn-info mb-3 me-2">Snail page</Link>
      <Link href="/recipe" className="btn btn-danger mb-3 me-5">Recipe page</Link>
      <button className="btn btn-warning mb-3" onClick={handleSignOut}>Log out</button>
      <Toaster />
      <h3 className="mb-4">Prediction Data</h3>
      <div className="row">
        {/** Form */}
        <div className="col-md-4">
          <div className="card mb-4">
            <div className="card-body">
              <form onSubmit={ handleFormSubmit }>
                <div className="mb-3">
                  <label className="form-label">Time Captured</label>
                  <input type="text" value={form.captured_at} onChange={(Event) => setform({
                    ...form,
                    captured_at: Event.target.value
                  })}className="form-control"/>
                </div>
                <div className="mb-3">
                  <label className="form-label">Location ID</label>
                  <input type="number" value={form.location_id ?? 0} onChange={(e) => setform({
                    ...form,
                    location_id: Number(e.target.value)
                  })}className="form-control"/>
                </div>
                <div className="mb-3">
                  <label className="form-label">Snail Type</label>
                  <input type="text" value={form.snail_type} onChange={(e) => setform({
                    ...form,
                    snail_type: String(e.target.value)
                  })}className="form-control"/>
                </div>
                <div className="mb-3">
                  <label className="form-label">Latitude</label>
                  <input type="number" value={form.latitude} onChange={(e) => setform({
                    ...form,
                    latitude: Number(e.target.value)
                  })}className="form-control"/>
                </div>
                <div className="mb-3">
                  <label className="form-label">Longitude</label>
                  <input type="number" value={form.longitude} onChange={(e) => setform({
                    ...form,
                    longitude: Number(e.target.value)
                  })}className="form-control"/>
                </div>
                <button className="btn btn-primary w-100">
                  Add
                </button>
              </form>
            </div>
          </div>
        </div>
        {/** Table */}
        <div className="col-md-8">
          <div className="table-responsive">
            <table className="table table-bordered">
              <thead className="table-light">
                <tr>
                  <th>Prediction ID</th>
                  <th>Time Captured</th>
                  <th>Location ID</th>
                  <th>Snail Type</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {
                  prediction.map( (singlePrediction) => (
                    <tr key ={singlePrediction.predictionID}>
                      <td>{singlePrediction.predictionID}</td>
                      <td>{new Date(singlePrediction.captured_at).toLocaleString("en-US", {
                        timeZone: "Asia/Manila",
                        year: "numeric",
                        month: "short",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true
                      })}</td>
                      <td>{singlePrediction.location_id}</td>
                      <td>{singlePrediction.snail_type}</td>
                      <td>
                        <button className="btn btn-danger btn-sm me-2" onClick={ () => singlePrediction.predictionID && predictionDelete(singlePrediction.predictionID)}>Delete</button>
                      </td>
                    </tr>
                  ) )
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
