import { test } from 'node:test';
import assert from 'node:assert/strict';
import { institutionalDefaults,institutionalSchema,saveInstitutionalSchema,visibleInstitutional } from '../src/lib/institutional/content.ts';
import { createPublicLeadSchema,updateLeadSchema } from '../src/server/modules/leads/leads.schemas.ts';

const lead={fullName:'Cliente de prueba',companyName:'Empresa de prueba',email:'qa@example.com',phone:'+591 70000000',serviceInterest:'PIGIM'};
test('a contact requires email and phone, but not subject, message or position',()=>{
  const data=createPublicLeadSchema.parse({body:lead}).body;
  assert.equal(data.subject,'');
  assert.equal(data.message,'');
  for(const field of ['email','phone']){
    assert.equal(createPublicLeadSchema.safeParse({body:{...lead,[field]:undefined}}).success,false);
    assert.equal(createPublicLeadSchema.safeParse({body:{...lead,[field]:'    '}}).success,false);
  }
  assert.equal(createPublicLeadSchema.safeParse({body:{...lead,subject:'',message:''}}).success,true);
  assert.equal(createPublicLeadSchema.safeParse({body:{...lead,subject:'x',message:'Hola'}}).success,true);
  assert.equal(updateLeadSchema.safeParse({params:{leadId:'da3b201d-40cb-4c9b-aa0b-d4b0146c12fd'},body:{subject:'',message:''}}).success,true);
});
test('institutional defaults match the approved four sections; hidden entries are excluded',()=>{
  const content=structuredClone(institutionalDefaults);
  assert.equal(institutionalSchema.safeParse(content).success,true);
  assert.equal(content.solutions.items.length,3);
  assert.equal(content.services.items.length,6);
  assert.equal(content.process.items.length,4);
  assert.equal(content.experiences.items.length,6);
  content.solutions.items[0].enabled=false;
  content.services.enabled=false;
  const published=visibleInstitutional(content);
  assert.equal(published.solutions.items.length,2);
  assert.equal(published.services.enabled,false);
  assert.equal(content.solutions.items.length,3);
});
test('institutional publishing validates revisions, unique IDs, image keys and product destinations',()=>{
  const content=structuredClone(institutionalDefaults);
  assert.equal(saveInstitutionalSchema.safeParse({body:{revision:0,content}}).success,true);
  assert.equal(saveInstitutionalSchema.safeParse({body:{revision:-1,content}}).success,false);
  content.solutions.items.push({...content.solutions.items[0]});
  assert.equal(institutionalSchema.safeParse(content).success,false);
  content.solutions.items.pop();
  content.experiences.items[0].productSlug=undefined;
  assert.equal(institutionalSchema.safeParse(content).success,false);
  content.experiences.items[0].productSlug='pigim';
  content.experiences.items[0].image='https://example.com/unknown.jpg';
  assert.equal(institutionalSchema.safeParse(content).success,false);
});
