"use client"
import React, { useEffect, useState, FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/browser-client";
import toast, { Toaster }from "react-hot-toast";
import  Swal from "sweetalert2"
import "sweetalert2/dist/sweetalert2.min.css"
import Link from "next/link";
import Image from "next/image";
import { Database } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type snailInt = Database["public"]["Tables"]["snails"]["Row"]
type snailInsert = Database ["public"]["Tables"]["snails"]["Insert"]
const supabase = getSupabaseBrowserClient();

export default function Home() {

  const router = useRouter();
  const [snail, setsnail] = useState<snailInt[]>([])
  const [form, setform] = useState<snailInsert>({
    name: "",
    image: "",
    toxicology: "",
    scientificName: ""
  })

  const [editID, setEditID] = useState<number | null>(null)
  useEffect ( () => { fetchSnail() }, [])

  function resetForm() {
    setform({name:"", image:"", toxicology:"", scientificName:""})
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

// Fetch Snail Data
  async function fetchSnail() {
    const {data,error} = await supabase
    .from("snails")
    .select("*")
    if (error) {
      toast.error(`Failed to read data ${error.message}`)
    } else {
      setsnail (data)
    }
  }

//Handle Form Submit
  async function handleFormSubmit(Event: FormEvent<HTMLFormElement>) {
    Event.preventDefault()
    console.log(form)
    if (editID ) {
      //Update
      const {error} = await supabase.from("snails").update(form).eq("id",editID)
      if (error) {
        toast.error("Failed to update snail")
      } else {
        toast.success("Snail updated successfully")
        fetchSnail()
        setEditID(null)
        setform({name: "", image: "", toxicology: "", scientificName: ""})
      }
    } else {
      //Add
      const {error} = await supabase.from("snails").insert(form)
        if (error) {
          toast.error(`Failed to create ${error.message}`)
        } else {
          toast.success("Added successfully")
          fetchSnail()
        }
        setform({
          name: "",
          image: "",
          toxicology: "",
          scientificName: ""
        })
    }
    
  }
  //Handle Snail Edit 
  function  snailEdit(snail: snailInt){
    setform(snail)
    if(snail.id){
      setEditID(snail.id)
    }
  }
  //Handle Snail Delete
  async function snailDelete(id: number){
    const result = await Swal.fire({
      title: "Delete Snail",
      text: "are you sure to delete snail?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#35d630ff",
      cancelButtonColor: "#d63b30ff",
      confirmButtonText: "Yes"
    })
    if(result.isConfirmed) {

      const snailDeleteData = snail.find(r => r.id === id)
      if(snailDeleteData?.image) {
        const fileName = snailDeleteData.image.split("/").pop();

        if (fileName) {
          const {error} = await supabase.storage
          .from("snail image")
          .remove([fileName])
          if (error) {
            toast.error(`Failed to delete image: ${error.message}`)
            return;
          }
        }
      }

      const {error} = await supabase.from("snails").delete().eq("id", id)
      if (error) {
        toast.error(`Failed to delete snail: ${error.message}`)
      } else {
        toast.success("Snail deleted successfully")
        fetchSnail()
      }
    }
  }
  //Handle image upload
  async function ImageUpload(e:React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const fileName = `${Date.now()}-${file.name}`;

    const {data , error} = await supabase.storage
    .from("snail image")
    .upload(fileName,file);

    if (error) {
        toast.error("Upload failed")
        return;
    }

    const {data: URLImage } = supabase.storage
    .from("snail image")
    .getPublicUrl(fileName);

    setform({...form, 
        image: URLImage.publicUrl,
    })
    toast.success("Image Uploaded");
}
  return (
    <>
    <div className="container my-5">
      <Link href="/location" className="btn btn-primary mb-3 me-2">Location Page</Link>
      <Link href="/prediction" className="btn btn-secondary mb-3 me-2">Prediction page</Link>
      <Link href="/recipe" className="btn btn-danger mb-3 me-5">Recipe page</Link>
      <button className="btn btn-warning mb-3" onClick={handleSignOut}>Log out</button>
      <Toaster />
      <h3 className="mb-4">Snail Data</h3>
      <div className="row">
        {/** Form */}
        <div className="col-md-4">
          <div className="card mb-4">
            <div className="card-body">
              <form onSubmit={ handleFormSubmit}>
                <div className="mb-3">
                  <label className="form-label">Snail Name</label>
                  <input type="text" value={form.name ?? ""} onChange={(Event) => setform({
                    ...form,
                    name: Event.target.value
                  })}className="form-control"/>
                </div>
                <div className="mb-3">
                  <label className="form-label">Image</label>
                  <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => ImageUpload(e)}
                  className="form-control"/>
                </div>
                <div className="mb-3">
                  <label className="form-label">Toxicology</label>
                  <input type="text" value={form.toxicology ?? ""} onChange={(Event) => setform({
                    ...form,
                    toxicology: Event.target.value
                  })}className="form-control"/>
                </div>
                <div className="mb-3">
                  <label className="form-label">Scientific Name</label>
                  <input type="text" value={form.scientificName ?? ""} onChange={(Event) => setform({
                    ...form,
                    scientificName: Event.target.value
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
                  <th>Snail ID</th>
                  <th>Snail Name</th>
                  <th>Image</th>
                  <th>Toxicology</th>
                  <th>Scientific Name</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {
                  snail.map( (singleSnail) => (
                    <tr key ={singleSnail.id}>
                      <td>{singleSnail.id}</td>
                      <td>{singleSnail.name}</td>
                      <td>
                        <img
                        src={singleSnail.image || "/snail.png"}
                        alt={singleSnail.name ?? ""}
                        width="80"
                        height="80"
                        style={{objectFit: "cover"}}
                        />
                      </td>
                      <td>{singleSnail.toxicology}</td>
                      <td>{singleSnail.scientificName}</td>
                      <td>
                        <button className="btn btn-warning btn-sm me-2" onClick={ () => snailEdit(singleSnail)}>Edit</button>
                        <button className="btn btn-danger btn-sm me-2" onClick={ () => singleSnail.id && snailDelete(singleSnail.id)}>Delete</button>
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
