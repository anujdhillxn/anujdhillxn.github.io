<script lang="ts">
    import { LOADED, API_URL } from "$lib/api";
    import ChargeWrapper from "./cursor/ChargeWrapper.svelte";
    import Button from "./ui/Button.svelte";

    const { apiCallStatus, commentList } = $props();
    let content = $state("");
    let author = $state("");

    const postComment = async () => {
        try {
            const resp = await fetch(`${API_URL}comment`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ author, content }),
            });

            const data = await resp.json();

            if (resp.ok) {
                alert(data.message);
                content = ""; // Clear the content field
                author = ""; // Clear the author field
            } else {
                throw new Error(data.message || "Failed to post comment");
            }
        } catch (e) {
            // @ts-ignore
            alert(e.message);
        }
    };
</script>

{#if apiCallStatus === LOADED}
    <div class="comments">
        <div>
            <h2>Or write anonymously</h2>
            <textarea maxlength="200" rows="2" aria-label="Comment" placeholder="Write comment..." bind:value={content}
            ></textarea>
            <input maxlength="200" aria-label="Your name" placeholder="Write your name..." bind:value={author} />
            <ChargeWrapper charge={-1}>
                <Button onclick={postComment}>Send</Button>
            </ChargeWrapper>
        </div>
        <ul class="scrolls">
            {#each commentList as item}
                <li>
                    <p>{item.content}</p>
                    <span><b>{item.author}</b> {item.dateAdded}</span>
                </li>
            {/each}
        </ul>
    </div>
{/if}

<style>
    .comments {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: clamp(1.5rem, 5vw, 4rem);
        margin-top: 2.5rem;
    }

    h2 {
        margin: 0 0 0.9rem;
        font-size: 1.1rem;
        font-weight: 500;
    }

    textarea,
    input {
        display: block;
        width: 100%;
        box-sizing: border-box;
        resize: none;
        margin-bottom: 0.7rem;
        padding: 0.8rem 1rem;
        border: 1px solid var(--line);
        border-radius: 10px;
        background: var(--panel);
        color: var(--text1);
        font: inherit;
        transition: border-color 0.3s;
    }

    ::placeholder {
        color: var(--text3);
        opacity: 1;
    }

    textarea:focus,
    input:focus {
        outline: none;
        border-color: var(--cursor);
    }

    ul {
        max-height: 15rem;
        margin: 0;
        padding: 0 1rem 0 0;
        overflow-y: auto;
        touch-action: pan-y;
        list-style: none;
    }

    li {
        padding: 0.8rem 0;
        border-bottom: 1px solid var(--line);
    }

    p {
        margin: 0 0 0.25rem;
        overflow-wrap: anywhere;
        color: var(--text1);
    }

    span {
        font-size: 0.8rem;
        color: var(--text3);
    }

    b {
        font-weight: 500;
        color: var(--negative2);
    }

    @media (max-width: 768px) {
        .comments {
            grid-template-columns: 1fr;
        }
    }
</style>
