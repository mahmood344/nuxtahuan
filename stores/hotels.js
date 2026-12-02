import {defineStore} from 'pinia'
const foodsRequests = new WeakMap()

export const useHotelStore=defineStore(
 'hotels',
 {

  state:()=>({

   hotels:[
    {
     id:3,
     title:'هتل آهوان'
    },
    {
     id:4,
     title:'هتل شکوه ایمان مشهد'
    }
   ],

    /*
 |--------------------------------------------------------------------------
 | SnappTrip Cities
 |--------------------------------------------------------------------------
 */

 snappTripCities:[],

 snappTripPopularCityNames: ['تهران', 'مشهد', 'کیش', 'شیراز', 'اصفهان', 'تبریز', 'قشم', 'یزد'],
 snappTripPopularCities:[],

 snappTripCitiesLoading:false,

 snappTripCitiesLoaded:false,

 snappTripCitiesError:null,
 // =========================
 // Search Results
 // =========================

 searchRooms:[],

 loading:false,

 backgroundLoading:false,

 searchFinished:false,


 // =========================
 // Booking
 // =========================

 selectedRooms:[],

 selectedRoomsFinalPricing:[],

 finalBookingPrice:0,
 // =========================
// Restaurant / CoffeeShop Foods
// =========================

 foods: [],
foodsLoading: false,
foodsLoaded: false,
foodsError: null,
  }),


  getters:{
getSearchRooms:(state)=>
 state.searchRooms,
   getSelectedRooms:(state)=>
    state.selectedRooms,


   totalSelectedRoomsPrice:(state)=>{

    return state.selectedRooms.reduce(
     (sum,room)=>
      sum+Number(room.price||0),
     0
    )

   }

  },


  actions:{
 validateMenuUser(username, password) {
  return this.menuUsers.some(user => user.username === String(username).trim() && user.password === String(password))
 },

    /*
|--------------------------------------------------------------------------
| Load SnappTrip Cities
|--------------------------------------------------------------------------
*/

async loadSnappTripCities(){

 /*
  * اگر قبلاً دریافت شده
  */
 if(
  this.snappTripCitiesLoaded&&
  this.snappTripCities.length>0
 ){
  return this.snappTripCities
 }


 /*
  * جلوگیری از درخواست همزمان
  */
 if(
  this.snappTripCitiesLoading
 ){
  return this.snappTripCities
 }


 this.snappTripCitiesLoading=true

 this.snappTripCitiesError=null


 try{

  const response=
   await $fetch(
    'https://api.ahuan.ir/api/SnappTrip/cities'
   )


  // console.log(
  //  'SNAPPTRIP CITIES RESPONSE:',
  //  response
  // )


  const items=
   Array.isArray(response)
    ?response
    :Array.isArray(response?.data)
     ?response.data
     :[]


  this.snappTripCities=
   items.map(
    item=>({

     id:
      Number(
       item?.id||
       0
      ),

     title:
      String(
       item?.title_fa||
       ''
      ),

     titleFa:
      String(
       item?.title_fa||
       ''
      ),

     titleEn:
      String(
       item?.title_en||
       ''
      ),

     stateId:
      Number(
       item?.state?.id||
       0
      ),

     stateName:
      String(
       item?.state?.title||
       ''
      )

    })
   )


  this.snappTripPopularCities = this.snappTripPopularCityNames
     .map(name => this.snappTripCities.find(city => city.title === name && city.id > 0))
     .filter(Boolean)

   this.snappTripCitiesLoaded=true


  // console.log(
  //  'SNAPPTRIP CITIES STORE:',
  //  this.snappTripCities
  // )


  return this.snappTripCities

 }
 catch(error){

  console.error(
   'SNAPPTRIP CITIES ERROR:',
   error
  )


  this.snappTripCities=[]
   this.snappTripPopularCities=[]

  this.snappTripCitiesError=
   error


  throw error

 }
 finally{

  this.snappTripCitiesLoading=false

 }

},
setSearchRooms(rooms){

 this.searchRooms=
  Array.isArray(rooms)
   ?rooms
   :[]

},


addSearchRooms(rooms){

 if(!Array.isArray(rooms))
  return

 this.searchRooms.push(
  ...rooms
 )

},


clearSearchRooms(){

 this.searchRooms=[]

},


clearHotelSearch(){

 this.searchRooms=[]

 this.loading=false

 this.backgroundLoading=false

 this.searchFinished=false

},
   // =========================
   // محاسبه قیمت نهایی یک اتاق
   // =========================

   calculateRoomFinalPrice(room){

    const count=
     Math.max(
      1,
      Number(room?.count||1)
     )


    // اگر basePrice از صفحه رزرو آمده باشد
    // خودش شامل تعداد اتاق است
    const basePrice=
     Number.isFinite(
      Number(room?.basePrice)
     ) &&
     Number(room?.basePrice)>0
      ?Number(room.basePrice)
      :Number(room?.unitPrice||0)*count


    const extraBedPrice=
     Number(
      room?.extraBedPrice||0
     )


    const noBedPrice=
     Number(
      room?.noBedPrice||0
     )


    return(
     basePrice+
     extraBedPrice+
     noBedPrice
    )

   },


   // =========================
   // Add Room
   // =========================

   addRoom(room){
// console.log(room , 'room');
    if(!room)
     return


    const normalizedRoom={
     ...room,

     count:
      Math.max(
       1,
       Number(room.count||1)
      ),

     unitPrice:
      Number(room.unitPrice||0),

     basePrice:
      Number(room.basePrice||0),

     extraBedCount:
      Number(room.extraBedCount||0),

     extraBedUnitPrice:
      Number(room.extraBedUnitPrice||0),

     extraBedPrice:
      Number(room.extraBedPrice||0),

     noBedCount:
      Number(room.noBedCount||0),

     noBedUnitPrice:
      Number(room.noBedUnitPrice||0),

     noBedPrice:
      Number(room.noBedPrice||0),
      provider:
 room.provider||
 'AHUAN',

providerRoomId:
 String(
  room.providerRoomId||
  room.roomId||
  ''
 ),

    }


    normalizedRoom.price=
     this.calculateRoomFinalPrice(
      normalizedRoom
     )

const exist=
 this.selectedRooms.find(
  item=>
   item.provider===
    normalizedRoom.provider&&

   String(
    item.providerRoomId||
    item.roomId||
    ''
   )===
   String(
    normalizedRoom.providerRoomId||
    normalizedRoom.roomId||
    ''
   )
 )
    


    if(exist){

     // همه اطلاعات را آپدیت کن
     Object.assign(
      exist,
      normalizedRoom
     )

    }
    else{

     this.selectedRooms.push(
      normalizedRoom
     )

    }


    // مبلغ کل store
    this.updateFinalBookingPrice()

   },


   // =========================
   // Refresh Pricing
   // =========================

   async refreshSelectedRoomsPricing(){

    const pricingItems=
     this.selectedRooms.map(room=>{

      const totalPrice=
       this.calculateRoomFinalPrice(
        room
       )


      // خود selectedRooms هم اصلاح شود
      room.price=totalPrice


      return{

       key:
        room.key,

       roomId:
        room.roomId,

       hotelId:
        room.hotelId,

       roomName:
        room.roomName,

       count:
        Number(room.count||1),


       // =====================
       // پایه
       // =====================

       unitPrice:
        Number(room.unitPrice||0),

       basePrice:
        Number(room.basePrice||0),


       // =====================
       // تخت اضافه
       // =====================

       extraBedCount:
        Number(
         room.extraBedCount||0
        ),

       extraBedService:
        room.extraBedService||'',

       extraBedUnitPrice:
        Number(
         room.extraBedUnitPrice||0
        ),

       extraBedPrice:
        Number(
         room.extraBedPrice||0
        ),


       // =====================
       // بدون تخت
       // =====================

       noBedCount:
        Number(
         room.noBedCount||0
        ),

       noBedService:
        room.noBedService||'',

       noBedUnitPrice:
        Number(
         room.noBedUnitPrice||0
        ),

       noBedPrice:
        Number(
         room.noBedPrice||0
        ),


       // =====================
       // نهایی
       // =====================

       totalPrice

      }

     })


    this.selectedRoomsFinalPricing=
     pricingItems


    this.finalBookingPrice=
     pricingItems.reduce(
      (sum,item)=>
       sum+
       Number(item.totalPrice||0),
      0
     )


    return pricingItems

   },


   // =========================
   // Update Total
   // =========================

   updateFinalBookingPrice(){

    this.finalBookingPrice=
     this.selectedRooms.reduce(
      (sum,room)=>
       sum+
       Number(room.price||0),
      0
     )

   },


   // =========================
   // Remove
   // =========================

   removeRoom(key){

    this.selectedRooms=
     this.selectedRooms.filter(
      room=>room.key!==key
     )

    this.updateFinalBookingPrice()

   },


   removeRoomByRoomId(roomId){

    this.selectedRooms=
     this.selectedRooms.filter(
      room=>
       room.roomId!==roomId
     )

    this.updateFinalBookingPrice()

   },


   // =========================
   // Clear
   // =========================

   clearRooms(){

    this.selectedRooms=[]

    this.selectedRoomsFinalPricing=[]

    this.finalBookingPrice=0

   },

async loadFoods(force = false) {

  // اطلاعات قبلاً دریافت شده‌اند
  if (this.foodsLoaded && !force) {
    return this.foods
  }

  // اگر درخواست هم‌زمان در حال اجراست
  const pending = foodsRequests.get(this)

  if (pending) {
    return pending
  }

  this.foodsLoading = true
  this.foodsError = null

  const request = (async () => {
    try {
      const response = await $fetch(
        'https://menu.ahuan.ir/api/foods'
      )

      const items = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : []

      this.foods = items

      // حتی پاسخ موفق و خالی هم بارگذاری شده محسوب می‌شود
      this.foodsLoaded = true

      return this.foods
    }
    catch (error) {
      console.error('FOODS API ERROR:', error)

      this.foodsError =
        error?.message || 'خطا در دریافت محصولات'

      // اگر داده قبلی داریم، با خطای refresh از بین نرود
      if (!this.foodsLoaded) {
        this.foods = []
      }

      throw error
    }
    finally {
      this.foodsLoading = false
    }
  })()

  foodsRequests.set(this, request)

  try {
    return await request
  }
  finally {
    foodsRequests.delete(this)
  }
},

  }

 }
)