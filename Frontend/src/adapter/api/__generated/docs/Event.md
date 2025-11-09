# Event


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** |  | [default to undefined]
**title** | **string** |  | [default to undefined]
**description** | **string** |  | [default to undefined]
**location** | **string** |  | [default to undefined]
**imageUrl** | **string** |  | [default to undefined]
**startDatetime** | **string** |  | [default to undefined]
**endDatetime** | **string** |  | [optional] [default to undefined]
**createdAt** | **string** |  | [default to undefined]
**updatedAt** | **string** |  | [default to undefined]
**eventToTags** | [**Array&lt;EventToTag&gt;**](EventToTag.md) |  | [optional] [default to undefined]
**eventToParticipants** | [**Array&lt;EventToParticipant&gt;**](EventToParticipant.md) |  | [optional] [default to undefined]

## Example

```typescript
import { Event } from './api';

const instance: Event = {
    id,
    title,
    description,
    location,
    imageUrl,
    startDatetime,
    endDatetime,
    createdAt,
    updatedAt,
    eventToTags,
    eventToParticipants,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
