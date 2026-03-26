const cl = console.log;

const BASE_URL = `https://b-20-blog-default-rtdb.firebaseio.com`
const BLOG_URL = `https://b-20-blog-default-rtdb.firebaseio.com/blogs.json`

const BlogForm = document.getElementById('BlogForm')
const blogContainer = document.getElementById('blogContainer')
const spinner = document.getElementById('spinner')
const titlecontrol = document.getElementById('title')
const authorcontrol = document.getElementById('author')
const categorycontrol = document.getElementById('category')
const contentcontrol = document.getElementById('content')
const addblogbtn = document.getElementById('addblogbtn')
const updateblogbtn = document.getElementById('updateblogbtn')

function snacbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
}
let BlogArr = []

function togglespinner(flag) {
    if (flag) {
        spinner.classList.remove('d-none')
    } else {
        spinner.classList.add('d-none')
    }
}

function objToArr(obj) {
    for (const key in obj)
        BlogArr.push({ ...obj[key], id: key })
}


async function MakeApiCall(api_url, method_name, msg_body = null) {
    togglespinner(true)
    msg_body = msg_body ? JSON.stringify(msg_body) : null

    const configobj = {
        method: method_name,
        body: msg_body,
        Headers: {
            auth: " Token From LS"
        }
    }
    try {
        let res = await fetch(api_url, configobj)
        let data = await res.json()
        if (!res.ok) {
            let err = res.error || data.statusText || 'something went wrong'
            throw new Error(err)
        }
        return data
    }
    catch (err) {
        snacbar(err, 'error')
    }
    finally {
        togglespinner()
    }
}


//read

function ctreateblogcards(arr) {
    let result = '';
    for (let i = arr.length - 1; i >= 0; i--) {
        result +=
            ` <div class="col-md-4 mb-4" id = "${arr[i].id}">
          <div class="card shadow h-100">
          <div class="card-header text-center">
           <h5 class="card-title">${arr[i].title}</h5>
           </div>
            <div class="card-body">
              <h6 class="card-subtitle mb-2 text-muted">
                By ${arr[i].author}
              </h6>

              <span class="badge text-primary mb-2">
                ${arr[i].category}
              </span>

              <p class="card-text">
                ${arr[i].content}
              </p>
            </div>
                <div class="card-footer d-flex justify-content-between">
                            <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                            <button  onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Delete</button>
                            </div>
          </div>
        </div>`
    }

    blogContainer.innerHTML = result;
}

async function fetchblog() {
    try {
        let data = await MakeApiCall(BLOG_URL, "GET")
        objToArr(data)
        ctreateblogcards(BlogArr)

    }
    catch (err) {
        snacbar(err, 'error')
    }

}
fetchblog()

//create

async function onblogsubmit(eve) {
    eve.preventDefault()

    let blog_obj = {
        title: titlecontrol.value,
        author: authorcontrol.value,
        category: categorycontrol.value,
        content: contentcontrol.value
    }

    try {
        let res = await MakeApiCall(BLOG_URL, "POST", blog_obj)
        BlogForm.reset()
        let col = document.createElement('div')
        col.className = 'col-md-4 mb-4'
        col.id = res.name
        col.innerHTML = `
          <div class="card shadow h-100">
          <div class="card-header text-center">
           <h5 class="card-title">${blog_obj.title}</h5>
           </div>
            <div class="card-body">
              <h6 class="card-subtitle mb-2 text-muted">
                By ${blog_obj.author}
              </h6>

              <span class="badge text-primary mb-2">
                ${blog_obj.category}
              </span>

              <p class="card-text">
                ${blog_obj.content}
              </p>
            </div>
                <div class="card-footer d-flex justify-content-between">
                            <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                            <button  onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Delete</button>
                            </div>
          </div>`

        blogContainer.append(col)
        snacbar(`The New Blog With Id ${res.name} Is Added Successfully !!`, 'success')
    }
    catch (err) {
        cl(err)
    }
}

//edit

async function onEdit(ele) {
    let EDIT_ID = ele.closest('.col-md-4').id
    localStorage.setItem('EDIT_ID', EDIT_ID)
    let EDIT_URL = `${BASE_URL}/blogs/${EDIT_ID}.json`

    try {
        let res = await MakeApiCall(EDIT_URL, "GET")

        titlecontrol.value = res.title
        authorcontrol.value = res.author
        categorycontrol.value = res.category
        contentcontrol.value = res.content

        updateblogbtn.classList.remove('d-none')
        addblogbtn.classList.add('d-none')
    }
    catch (err) {
        cl(err)
    }

}

//update

async function onblogupdate() {
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATED_URL = `${BASE_URL}/blogs/${UPDATE_ID}.json`
    let UPDATED_OBJ = {
        title: titlecontrol.value,
        author: authorcontrol.value,
        category: categorycontrol.value,
        content: contentcontrol.value

    }
    try {
        let res = await MakeApiCall(UPDATED_URL, "PATCH", UPDATED_OBJ)
        BlogForm.reset()
        let col = document.getElementById(UPDATE_ID)
        col.querySelector('.card-header h5').innerText = res.title
        col.querySelector('.card-body h6').innerText = res.author
        col.querySelector('.card-body span').innerText = res.category
        col.querySelector('.card-body p').innerText = res.content

        updateblogbtn.classList.add('d-none')
        addblogbtn.classList.remove('d-none')

        snacbar(`The New Blog with id ${UPDATE_ID} is Updated Successfully !!! `, 'success')
    }
    catch (err) {
        cl(err)
    }

}

//delete

async function onRemove(ele) {
    let REMOVE_ID = ele.closest('.col-md-4').id

    try {
        let getConfirm = await Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!"
        })
        if (getConfirm.isConfirmed) {
            let REMOVE_URL = `${BASE_URL}/blogs/${REMOVE_ID}.json`
            let res = await MakeApiCall(REMOVE_URL, "DELETE")
            ele.closest('.col-md-4').remove()
            snacbar(`the Blog with id ${REMOVE_ID}is removed successfully !!!`, 'success')
        }

    }
    catch (err) {
        cl(err)
    }
}



BlogForm.addEventListener('submit', onblogsubmit)
updateblogbtn.addEventListener('click', onblogupdate)


