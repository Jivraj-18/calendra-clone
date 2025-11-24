## Backend setup 

cd backend
npm install
npx prisma generate  
`npx prisma db push` # Pushes schema without migrations to db good and fast for local deveopment or # use `npx prisma migrate dev` for migrations
npm run dev



## Frontend setup 
cd frontend
npm install
npm run dev


## Debugging Steps : 
1. For opening database studio on port 5555 : `npx prisma studio` 

