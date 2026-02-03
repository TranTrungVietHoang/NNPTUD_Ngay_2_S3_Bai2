async function getData() {
    try {
        let res = await fetch('http://localhost:3000/posts');
        let posts = await res.json();
        let body = document.getElementById('table_body');
        body.innerHTML = '';
        for (const post of posts) {
            const deletedClass = post.isDeleted ? 'class="deleted"' : '';
            const buttonValue = post.isDeleted ? 'Restore' : 'Delete';
            const buttonAction = post.isDeleted ? `Restore(${post.id})` : `Delete(${post.id})`;
            body.innerHTML += `<tr ${deletedClass}>
                <td>${post.id}</td>
                <td>${post.title}</td>
                <td>${post.views}</td>
                <td><input type='submit' value='${buttonValue}' onclick='${buttonAction}'></td>
            </tr>`
        }
    } catch (error) {
        console.log(error);
    }
}
async function Save() {
    let id = document.getElementById('txt_id').value;
    let title = document.getElementById('txt_title').value;
    let views = document.getElementById('txt_views').value;

    if (id) {
        // Edit existing post
        let getItem = await fetch('http://localhost:3000/posts/' + id);
        if (getItem.ok) {
            let existingPost = await getItem.json();
            let res = await fetch('http://localhost:3000/posts/' + id, {
                method: 'PUT',
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    title: title,
                    views: views,
                    isDeleted: existingPost.isDeleted
                })
            })
            if (res.ok) {
                console.log("thanh cong");
                getData();
            }
        }
    } else {
        // Create new post with auto-increment ID
        let allPosts = await fetch('http://localhost:3000/posts');
        let posts = await allPosts.json();
        let maxId = 0;
        for (const post of posts) {
            let postId = parseInt(post.id);
            if (postId > maxId) {
                maxId = postId;
            }
        }
        let newId = (maxId + 1).toString();

        let res = await fetch('http://localhost:3000/posts', {
            method: 'POST',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: newId,
                title: title,
                views: views,
                isDeleted: false
            })
        })
        if (res.ok) {
            console.log("thanh cong");
            getData();
        }
    }
}
async function Delete(id) {
    // Soft delete by setting isDeleted to true
    let getPost = await fetch('http://localhost:3000/posts/' + id);
    if (getPost.ok) {
        let post = await getPost.json();
        let res = await fetch('http://localhost:3000/posts/' + id, {
            method: 'PUT',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                ...post,
                isDeleted: true
            })
        })
        if (res.ok) {
            console.log("xoa mem thanh cong");
            getData();
        }
    }
}

async function Restore(id) {
    // Restore deleted post by setting isDeleted to false
    let getPost = await fetch('http://localhost:3000/posts/' + id);
    if (getPost.ok) {
        let post = await getPost.json();
        let res = await fetch('http://localhost:3000/posts/' + id, {
            method: 'PUT',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                ...post,
                isDeleted: false
            })
        })
        if (res.ok) {
            console.log("khoi phuc thanh cong");
            getData();
        }
    }
}

getData();
