"use client"
import { useEffect, useState, FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/browser-client";
import { Database } from "@/lib/supabase";
import toast, { Toaster }from "react-hot-toast";
import  Swal from "sweetalert2"
import "sweetalert2/dist/sweetalert2.min.css"
import Link from "next/link";
import { useRouter } from "next/navigation";

type LocationInt = Database["public"]["Tables"]["locations"]["Row"]
type LocationInsert = Database["public"]["Tables"]["locations"]["Insert"]
const supabase = getSupabaseBrowserClient();

export default function Home() {

  const router = useRouter();
  const [locations, setlocations] = useState<LocationInt[]>([])
  const [form, setform] = useState<LocationInsert>({
    locationName: "",
    biluluko_count: 0,
    bayuko_count: 0,
  })

  const [editID, setEditID] = useState<number | null>(null)
  useEffect ( () => { fetchLocation() }, []);
//reset Form
  function resetForm() {
      setform({locationName: "", biluluko_count: 0, bayuko_count: 0})
    }
//Handle Sign out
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

//Fetch Location Data
  async function fetchLocation() {
    const {data,error} = await supabase
    .from("locations")
    .select("*")
    if (error) {
      toast.error(`Failed to read data ${error.message}`)
    } else {
      setlocations (data)
    }
  }

//Handle Form Submit
  async function handleFormSubmit(Event: FormEvent<HTMLFormElement>) {
    Event.preventDefault()
//Update
    if (editID ) {
      const {error} = await supabase
        .from("locations")
        .update(form)
        .eq("location_id",editID)
      if (error) {
        toast.error(`Failed to update: ${error.message}`)
      } else {
        toast.success("Location updated successfully")
        setEditID(null);
        resetForm();
        fetchLocation();
      }
    } else {
//Add
      const {error} = await supabase
      .from("locations")
      .insert(form)
        if (error) {
          toast.error(`Failed to create ${error.message}`)
        } else {
          toast.success("Added successfully")
          resetForm();
          fetchLocation();
        }
    }
  }
//Handle Location Edit 
  function  locationEdit(locations: LocationInt){
    setform(locations)
    if(locations.location_id){
      setEditID(locations.location_id)
    }
  }
//Handle Location Delete
  async function locationDelete(ID: number){
    const result = await Swal.fire({
      title: "Delete Location",
      text: "are you sure to delete location?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#35d630ff",
      cancelButtonColor: "#d63b30ff",
      confirmButtonText: "Yes"
    })
    if(result.isConfirmed) {
      const {error} = await supabase
      .from("locations")
      .delete()
      .eq("location_id", ID)
      if (error) {
        toast.error(`Failed to delete ${error.message}`)
      } else {
        toast.success("Location deleted successfully")
        fetchLocation()
      }
    }
  }
  return (
    <>
    <div className="container my-5">
      <Link href="/prediction" className="btn btn-secondary mb-3 me-2">Prediction page</Link>
      <Link href="/snail" className="btn btn-info mb-3 me-2">Snail page</Link>
      <Link href="/recipe" className="btn btn-danger mb-3 me-5">Recipe page</Link>
      <button className="btn btn-warning mb-3" onClick={handleSignOut}>Log out</button>
      <Toaster />
      <h3 className="mb-4">Location Data</h3>
      <div className="row">
        {/** Form */}
        <div className="col-md-4">
          <div className="card mb-4">
            <div className="card-body">
              <form onSubmit={ handleFormSubmit}>
                <div className="mb-3">
                  <label className="form-label">Location Name</label>
                  <input type="text" value={form.locationName} onChange={(Event) => setform({
                    ...form,
                    locationName: Event.target.value
                  })}className="form-control"/>
                </div>
                <div className="mb-3">
                  <label className="form-label">Biluluko Count</label>
                  <input 
                    type="number" 
                    value={form.biluluko_count ?? 0}
                    onChange={(e) => setform({
                    ...form,
                    biluluko_count: Number(e.target.value)
                  })}className="form-control"/>
                </div>
                <div className="mb-3">
                  <label className="form-label">Bayuko Count</label>
                  <input type="text" value={form.bayuko_count ?? 0} onChange={(e) => setform({
                    ...form,
                    bayuko_count: Number(e.target.value)
                  })}className="form-control"/>
                </div>
                <button className="btn btn-primary w-100">
                  {editID ? "Update" : "Add"}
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
                  <th>Location ID</th>
                  <th>Location Name</th>
                  <th>Biluluko Count</th>
                  <th>Bayuko Count</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {
                  locations.map( (singleLocation) => (
                    <tr key ={singleLocation.location_id}>
                      <td>{singleLocation.location_id}</td>
                      <td>{singleLocation.locationName}</td>
                      <td>{singleLocation.biluluko_count}</td>
                      <td>{singleLocation.bayuko_count}</td>
                      <td>
                        <button className="btn btn-warning btn-sm me-2" onClick={ () => locationEdit(singleLocation)}>Edit</button>
                        <button className="btn btn-danger btn-sm me-2" onClick={ () => singleLocation.location_id && locationDelete(singleLocation.location_id)}>Delete</button>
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
