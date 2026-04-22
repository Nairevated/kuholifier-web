"use client"
import React, { useEffect, useState, FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/browser-client";
import { Database } from "@/lib/supabase";
import toast, { Toaster }from "react-hot-toast";
import  Swal from "sweetalert2"
import "sweetalert2/dist/sweetalert2.min.css"
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { StorageError } from "@supabase/storage-js";

type RecipeInt = Database["public"]["Tables"]["recipe"]["Row"]
type RecipeInsert = Database["public"]["Tables"]["recipe"]["Insert"]
const supabase = getSupabaseBrowserClient();

export default function Home() {

  const router = useRouter();
  const [recipe, setrecipe] = useState<RecipeInt[]>([])
  const [form, setform] = useState<RecipeInsert>({
    name: "",
    ingredient: "",
    preparation: "",
    cooking: "",
    image: ""
  })

  const [editID, setEditID] = useState<number | null>(null)
  useEffect ( () => { fetchRecipe() }, [])
//Reset Form
  function resetForm() {
    setform({name:"", ingredient:"", preparation:"", cooking:"", image:""})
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

//Fetch Recipe Data
  async function fetchRecipe() {
    const {data,error} = await supabase
    .from("recipe")
    .select("*")
    if (error) {
      toast.error(`Failed to read recipe: ${error.message}`)
    } else {
      setrecipe (data)
    }
  }
//Handle Form Submit
  async function handleFormSubmit(Event: FormEvent<HTMLFormElement>) {
    Event.preventDefault()
//Update    
    if (editID ) {
      const {error} = await supabase
        .from("recipe")
        .update(form)
        .eq("id",editID)
      if (error) {
        toast.error(`Failed to update recipe: ${error.message}`)
      } else {
        toast.success("Recipe updated successfully")
        setEditID(null);
        resetForm();
        fetchRecipe();  
      }
    } else {
//Add
      const {error} = await supabase
        .from("recipe")
        .insert(form)
          if (error) {
            toast.error(`Failed to create recipe: ${error.message}`)
          } else {
            toast.success("Added successfully")
            resetForm();
            fetchRecipe()
          }
    }  
  }
//Edit Recipe
  function  recipeEdit(recipe: RecipeInt){
    setform(recipe)
    if(recipe.id){
      setEditID(recipe.id)
    }
  }
//Handle Recipe Delete
  async function recipeDelete(id: number){
    const result = await Swal.fire({
      title: "Delete Recipe",
      text: "are you sure to delete recipe?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#35d630ff",
      cancelButtonColor: "#d63b30ff",
      confirmButtonText: "Yes"
    });

    if(result.isConfirmed) {
      const recipeDeleteData = recipe.find(r => r.id === id)

      if(recipeDeleteData?.image) {
        const fileName = recipeDeleteData.image.split("/").pop();

        if (fileName) {
          const {error} = await supabase.storage
          .from("recipe image")
          .remove([fileName])
          if (error) {
            toast.error(`Failed to delete image: ${error.message}`)
            return;
          }
        }
      }
      const {error} = await supabase
        .from("recipe")
        .delete()
        .eq("id", id)
        if (error) {
          toast.error(`Failed to delete recipe: ${error.message}`)
        } else {
          toast.success("Recipe deleted successfully")
          fetchRecipe()
      }
    }
  }
  //Handle image upload
  async function ImageUpload(e:React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const fileName = `${Date.now()}-${file.name}`;

    const {data , error} = await supabase.storage
    .from("recipe image")
    .upload(fileName,file);

    if (error) {
        toast.error(`Upload failed: ${error.message}`)
        return;
    }

    const {data: URLImage } = supabase.storage
    .from("recipe image")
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
      <Link href="/snail" className="btn btn-info mb-3 me-5">Snail page</Link>
      <button className="btn btn-warning mb-3" onClick={handleSignOut}>Log out</button>
      <Toaster />
      <h3 className="mb-4">Recipe List</h3>
      <div className="row">
        {/** Form */}
        <div className="col-md-4">
          <div className="card mb-4">
            <div className="card-body">
              <form onSubmit={ handleFormSubmit}>
                <div className="mb-3">
                  <label className="form-label">Recipe Name</label>
                  <input type="text" value={form.name} onChange={(Event) => setform({
                    ...form,
                    name: Event.target.value
                  })}className="form-control"/>
                </div>
                <div className="mb-3">
                  <label className="form-label">Ingredients</label>
                  <input type="text" value={form.ingredient} onChange={(Event) => setform({
                    ...form,
                    ingredient: Event.target.value
                  })}className="form-control"/>
                </div>
                <div className="mb-3">
                  <label className="form-label">Preparation</label>
                  <input type="text" value={form.preparation} onChange={(Event) => setform({
                    ...form,
                    preparation: Event.target.value
                  })}className="form-control"/>
                </div>
                <div className="mb-3">
                  <label className="form-label">Cooking</label>
                  <input type="text" value={form.cooking} onChange={(Event) => setform({
                    ...form,
                    cooking: Event.target.value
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
                  <th>Recipe ID</th>
                  <th>Recipe Name</th>
                  <th>Ingredients</th>
                  <th>Preparation</th>
                  <th>Cooking</th>
                  <th>Image</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {
                  recipe.map( (singleRecipe) => (
                    <tr key ={singleRecipe.id}>
                      <td>{singleRecipe.id}</td>
                      <td>{singleRecipe.name}</td>
                      <td>
                        <ol>
                            {singleRecipe.ingredient.split("\n").map((step, index) => (
                                <li key={index}>{step}</li>
                            ))}
                        </ol>
                      </td>
                      <td>
                        <ol>
                            {singleRecipe.preparation.split(".").map((step, index) => (
                                <li key={index}>{step}</li>
                            ))}
                        </ol>
                      </td>
                      <td>
                        <ol>
                            {singleRecipe.cooking.split(".").map((step, index) => (
                                <li key={index}>{step}</li>
                            ))}
                        </ol>
                      </td>
                      <td>
                        <img
                        src={singleRecipe.image || "/image.png"}
                        alt={singleRecipe.name}
                        width="80"
                        height="80"
                        style={{objectFit: "cover"}}
                        />
                      </td>
                      <td>
                        <button className="btn btn-warning btn-sm me-2" onClick={ () => recipeEdit(singleRecipe)}>Edit</button>
                        <button className="btn btn-danger btn-sm me-2" onClick={ () => singleRecipe.id && recipeDelete(singleRecipe.id)}>Delete</button>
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