# ED_BAKED guard — user ke editor save kabhi na udein

User ka pakka order (29 Dec 2026): "mai kuch bhi aage se save kru to
tum gar website update krte ho purana wala sab ht jata hai to aage se
ye kuch bhi n aate iske baad se"

## Har website update se pehle (lazmi)
1. `git fetch orvnex main` — GitHub ka taaza code lo.
2. GitHub wale `index.html` ka `ED_BAKED` nikalo, hash + counts
   (edits/trees/props/treeDel/propDel) note karo.
3. Apne local badlav usi taaze code par lagao. Agar local file purani
   hai to pehle `ED_BAKED` ko union-merge karo (purana + naya, kuch
   delete nahi) — server `api/editor-save.js` ka `bakedUnion` yahi
   karta hai, wahi niyam yahan bhi.
4. Push se pehle dobara fetch: agar user ne beech me save kiya hai
   (ED_BAKED badla hai) to phir union-merge karo, phir push karo.
5. Push ke baad live file (wander-valley.vercel.app) ka ED_BAKED hash
   aur counts pehle wale se milao: barabar ya zyada (union) hona
   chahiye, ek bhi save ki cheez kam nahi.

## Kabhi nahi
- Purane export/HTML se `index.html` overwrite mat karo.
- `api/editor-save.js` mat hatao/badlo bina merge niyam rakhe.
- ED_BAKED khaali/chhota karke push mat karo. Sirf user ka khud ka
  "Sab wapas" (reset) save purana hata sakta hai.
