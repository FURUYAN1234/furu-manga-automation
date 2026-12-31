# Save One X Post as a Draft in Buffer

Only this chapter is an optional hands-on exercise. Do not include it in scheduled automation prompts. The practice program does not connect to Buffer. Drafts are stored externally and may be visible to members of the same organization. Choose only original images and text that are safe to publish.

## 1. Get Help with Initial Sign-Up

> Guide me step by step, matching my current screen, to create an account on the [official Buffer site](https://buffer.com/) and connect one X account I want to use. Do not guess or operate on screens you cannot see. If I already have an account, use the existing one. I will handle login, authentication, reviewing terms of service, and approving permissions on the official screens myself. Do not ask for passwords or verification codes, and do not select paid options or publish posts.

- Select the organization to use in Buffer and open [Channels](https://publish.buffer.com/settings/channels). If the target X account is already there, no addition is needed.
- If it is not connected, check which X account is logged into your browser, then select X/Twitter from Channels. Verify the account and permissions before authorizing the connection, and do not proceed if they do not match. After connecting, verify the entry in Channels.
- Check [Buffer's X connection guide](https://support.buffer.com/en-us/articles/using-xtwitter-with-buffer-nA84XnWtuU) and the limits of your plan. Personal Facebook profiles are outside the scope of this procedure.

## 2. Check What the AI Can Access

Open [Buffer's official MCP connection guide](https://developers.buffer.com/guides/integrations/mcp.html) in a supported AI client. This is a separate connection from the manga app's local MCP. In a supported client, select or register the official server `https://mcp.buffer.com/mcp` in the integration settings and connect via the official authorization screen. Keep pre-write approval enabled. Never paste secrets into chat or save them in Git.

> I authorize read-only access. Check separately whether my target X account is connected in Buffer, whether there is a feature to save drafts only, and whether an image can be attached. Do not display personal names, email addresses, internal IDs, other channels, or credentials. Do not upload images, save drafts, schedule, or post yet.

If the account is not connected or permissions are insufficient, stop after reviewing the promotional copy in the next step. Even when authorized, never use any capability that cannot distinguish saving a draft from posting normally.

## 3. Write Promotional Copy Without Spoiling the Punchline

> Compare the publishable original comic I provide with this teaser. "On a rainy day, a shop clerk sprints down the shopping arcade. Something looks strange about how they're holding their umbrella." If it explains the final panel, give me one alternative that hides that reveal. If you cannot read the image, tell me so. Use only the work title, author name, AI usage disclosure, and required links that I have verified. Do not register the image externally. Display the draft here and stop.

## 4. Save Only the One Verified Draft

> The save destination is only the single X channel in the organization I specified. Show me the body text, link, single image, and save destination, and do not write anything until I approve saving this content as a Buffer draft. After approval, check whether the same post already exists in drafts, scheduled posts, or published posts. If you confirm it is absent, save one copy of the approved text and image as a draft in Buffer. Do not edit or delete existing items, schedule, publish, or forward to other platforms. Abort if read access is insufficient, the save outcome is unknown, or the operation cannot be limited to drafts. Do not retry automatically. Tell me where to check.

In the [official API draft example](https://developers.buffer.com/examples/create-draft-post.html), `createPost` explicitly sets `saveToDraft: true`. Confirm that your integration provides the same capability, and stop if the pre-execution confirmation screen does not clearly indicate it is a draft. Simply omitting a scheduled time does not make a post a draft.

Open Drafts for the target X channel in Buffer and verify there is exactly one entry with the matching image, text, and link. If you used the API, also verify that the returned `status` is `draft`. Confirm that the same post is not in the scheduled queue to finish. If the outcome is unknown, do not repeat the same operation. Inspect drafts, scheduled posts, and published posts instead.

Return to [Terms of Use and Rights Checklist](../../SERVICES.md).
